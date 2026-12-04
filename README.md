# World 2100 · 百年治国模拟器

> **World 2100 · Century Statecraft Simulator** —— 一款零构建、零运行时依赖的纯原生 HTML5 / ES Modules 网页策略模拟游戏。选择全球 **193 个联合国会员国**之一，以冷幽默讽刺史书体掌舵 2000–2100 年的百年国运。

## 核心特性

- **193 国真实起点与百年推演**：仅收录 193 个联合国会员国（排除非会员实体），内置 1995–2026 年历史数据序列与 6 大洲国情档案；2000–2026 年锁定真实人口/GDP 走势且零吞并，2026 年后进入全自由演化。
- **深度因果与双榜竞争**：
  - 8 项宏观指标（经济、幸福、自由度、稳定度、科技、军力、声望、生态）、归一化国库与可恢复破产机制、`swissFund` 离岸黑金隔离与秘密账本泄密风险。
  - 追赶式 GDP 增长与 `1.6×` 人均上限，区分「国富民强榜」与「综合国力榜」两条路线；支持科技奇点全球独占加成。
  - `InertiaQueue` 滞后效果队列与历史归因、2025/2050/2075 阶段复盘，以及 2026 年起对陪跑国的一键接管与亡前快照回溯。
- **官员与国民心情系统**：16 种表情状态，6 位内阁官员立绘右下角动态叠加心情徽章，国民整体情绪以 `10×10` 汉密尔顿网格呈现。
- **丰富事件与多结局海报**：506 条事件（含历史、国别、文化圈、多幕事件链与未来奇点）、三视角媒体短评、29 个瀑布式结局、课堂/合家欢降权开关，以及 `1080×1440` 结局纪念海报 PNG 导出。
- **DQ Q 版复古美术与可选像素特效**：预生成 28 张 `1024×640` 事件横幅、1 张 `1600×900` 无国界模糊卡通世界底图、24 张 `512×512` 透明底分域官员立绘、5 组精灵图集（64 枚图标/表情 + 10 枚 UI 九宫格元素），并最小化提取 6 组 `pixelfx` 像素特效（支持顶栏一键关闭及 `prefers-reduced-motion`）。
- **全 13 语种动态加载与 RTL 适配**：支持 `zh-CN`、`en`、`zh-TW`、`es`、`pt`、`fr`、`ja`、`ko`、`de`、`hi`、`id`、`ar`（现代标准阿拉伯语 RTL + BiDi 数字隔离）、`ru`；按需动态 `import()` 语言包，全局样式采用纯逻辑 CSS，支持局内热切换与多文字海报排版。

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

仅在运行自动化测试、资源/多语言门禁、蒙特卡洛平衡压测或重新打包美术图集时，才需要安装开发依赖（`package.json` 仅包含 `flag-icons` 和 `sharp` 两个 `devDependencies`）。

**环境要求**：Node.js（当前已验证版本 `v24.22.3`，支持原生 `node --test` 与 ES Modules）。

```bash
npm install
```

### 常用校验与测试命令

```bash
# 运行全部单元测试（14 个测试文件，120 条用例）
npm test

# M1 双语（zh-CN / en）事件与文案基线校验
npm run validate:m1

# M2 全量事件与美术资产校验（尺寸、透明角点、体积上限、图集帧非空像素）
node scripts/validate_events.mjs --stage m2

# M3 全 13 语种文案、占位符、长度与 13×193 国名校验
node scripts/validate_i18n.mjs --stage m3

# 按需增量校验指定语种（示例）
node scripts/validate_i18n.mjs --langs zh-TW,ja,ar

# 无头蒙特卡洛平衡压测（2,229 局普通模式，8 项量化门禁）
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
| `scripts/art_prompts.json` | 事件大图、世界底图、官员立绘与 5 组图集的统一提示词与键名清单 |
| `scripts/pack_atlas.mjs` | 基于 `sharp` 的 `#FF00FF` 品红去底（含内孔 BFS 与轮廓去溢色）、波谷切图与图集打包（支持 `--events`、`--map`、`--officials`、`--atlases`、`--all`） |
| `scripts/validate_events.mjs` | 事件逻辑、合规边界与 M2 美术资产门禁（支持 `--stage m1\|m2` 与 `--only`） |
| `scripts/validate_i18n.mjs` | 多语言键齐性、占位符、长度与 193 国名校验（支持 `--stage m1\|m3` 与 `--langs`） |
| `scripts/sim_headless.mjs` | 8 项平衡与结局可达性蒙特卡洛压测脚本 |

> 原始生图素材目录 `assets/raw/` 与依赖目录 `node_modules/` 均已配置在 `.gitignore` 中，不会提交到仓库。

## 目录结构

```text
World2100/
├── index.html                  # 单页入口（含内联 SVG favicon）
├── css/                        # 纯逻辑 RTL 兼容样式（main / dq-theme / newspaper）
├── js/
│   ├── main.js                 # GameController 主循环、时钟防重入与接管控制
│   ├── rng.js                  # 确定性伪随机数生成器
│   ├── data/                   # 193 国数据、历史序列、派系/科技/因果/结局与 506 条事件逻辑
│   ├── engine/                 # 核心纯逻辑引擎（sim / world_sim / peers / mood / event_runner / auto_agent）
│   ├── i18n/                   # 国际化运行时与 13 语种模块化语言包（locales/<lang>/）
│   ├── ui/                     # 界面渲染、图集切片、老式报纸、心情视图、地图、海报与 fx_bridge
│   └── vendor/pixelfx/         # 精简提取的 6 组像素特效核心子集（18 个文件）
├── assets/
│   ├── flags/                  # 193 枚本地化 SVG 国旗
│   ├── events/                 # 28 张 1024×640 事件横幅 PNG
│   ├── map/                    # 1 张 1600×900 无国界模糊世界底图 PNG
│   ├── officials/              # 24 张 512×512 透明底官员半身立绘 PNG
│   └── atlases/                # 5 对精灵图集 PNG + JSON 坐标清单
├── scripts/                    # 离线抓数、抠图打包、校验与压测脚本
├── tests/                      # 14 个 Node 原生单元测试套件
└── docs/                       # 调研数据与完整设计规格/实施计划
```

## 设计文档与合规原则

- 严格遵守：**仅限 193 个联合国会员国**、**无国界线模糊地图（零疆域争端）**、**零真实在世政治人物姓名与肖像**、**零种族/性别歧视**，极端题材统一以讽刺史书体脱敏表达。
- 完整设计文档见 [`docs/superpowers/specs/2026-12-03-world2100-design.md`](docs/superpowers/specs/2026-12-03-world2100-design.md)，各阶段实施计划位于 `docs/superpowers/plans/`。

## 第三方许可声明

- **`js/vendor/pixelfx/`**：最小化抽取自开源像素特效库，采用 MIT License，详见 [`js/vendor/pixelfx/LICENSE`](js/vendor/pixelfx/LICENSE) 与 [`js/vendor/pixelfx/NOTICE.md`](js/vendor/pixelfx/NOTICE.md)。
- **`flag-icons` / `sharp`**：仅作为 `devDependencies` 用于离线提取国旗与打包图集，浏览器运行期零引用。
