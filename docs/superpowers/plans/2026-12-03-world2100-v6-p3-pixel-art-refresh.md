# World 2100 v6-P3（24 官员 + 140 事件 16-bit 像素立绘全量刷新）Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 严格按 `3rd/doc/char-prompt.txt`（3:4 炭灰底 16-bit JRPG 像素人物）与 `3rd/doc/event-prompt.txt`（16:9 宽屏 16-bit JRPG 像素故事插画）全量重绘 `24` 张官员立绘（`480×640`）与 `140` 张事件插画（`1024×576`），升级打包脚本、UI/海报容器与终态 `--stage v6` 质检门禁。

**Architecture:** 升级 `scripts/pack_atlas.mjs` 增加 `charcoal-frame` 3:4 智能上偏裁切模式（跳过 `#FF00FF` 抠图保留深藏青/深棕描边与炭灰平涂底）及 `1024×576` 16:9 事件打包；编纂 `scripts/art_prompts_v6.json` 收录 164 条结构化英文 prompt；适配 CSS/UI/海报为 `3:4` 像素肖像框与 `16:9` 像素横幅（`image-rendering: pixelated`）；分 **8 个批次** 并行派发 `image-generator` 生成原图并落入 `assets/raw/v6/`（已 gitignore），经 `sharp` 批量压图与哈希/色值/空白质检后提交，更新 `assets/events/manifest.json` 至 `140/140`。

**Tech Stack:** Node `v24`, `sharp` (`^0.35.6`), `image-generator` subagent, Headless Google Chrome 157.

**Spec:** `docs/superpowers/specs/2026-12-03-world2100-v6-overhaul-design.md` (§6, §7 P3, §8)

**Prerequisite:** `v6-P2` complete (`140` `EVENT_ILLUSTRATION_KEYS`, `assets/events/manifest.json`, 13/13 i18n green).

## Global Constraints

- 官员立绘：`24` 张，`assets/officials/{role}_{variant}.png`，精确 **`480×640`（3:4）**，`<= 180 KB`，**炭灰平涂底**（四角 `max(r,g,b) <= 85` 且 `max-min <= 28`），无文字/UI/边框/模糊/平滑渐变，零真实在世政治人物长相。
- 事件插画：`140` 张，`assets/events/{category}_{subtype}.png`，精确 **`1024×576`（16:9）**，`<= 400 KB`（目标均值 `160–240 KB`），无对话框/字幕/可读文字/UI/速度线/模糊/平滑渐变，零敏感国界线或真实在世政治人物。
- **不重绘** `assets/atlases/*.png`（5 套 UI/图标图集）与 `assets/map/world_blur_dq.png`。
- **严禁提交** `assets/raw/` 与 `3rd/`（已 gitignore）。
- **图像上下文卫生（硬红线）**：主会话 **绝不** 直接 `read_file` `.png`/`.jpg` 文件；所有视觉抽检必须通过 `sharp` 数值脚本或独立子代理返回 **纯文本** 报告。

## Review Focus

- **`image-generator` 输出宽高比偏差 / 误画白边或字幕**：`pack_atlas.mjs` 必须用 `sharp` 精确裁切/缩放至 `480×640` / `1024×576`，并检测高亮纯白外框或四角非炭灰的官员图，自动标记重绘清单。（Pinned in Task 1 & Task 3）
- **140 张图批量生成误贴重图或纯黑死图**：`--stage v6` 校验必须同时检查文件 `SHA-256` 唯一性、8×8 灰度均值哈希（Hamming 距离 `<= 2` 告警/失败）与像素标准差（拒绝纯色/黑屏）。（Pinned in Task 1 & Task 4）
- **保留旧 `chroma-key` 抠图单测兼容**：`cleanPortrait` 默认对 `officials` 批处理用 `mode: 'charcoal-frame'`，但保留 `mode: 'chroma-key'` 分支防止既有 `tests/pack_atlas.test.mjs` 抠图回归测试失效。（Pinned in Task 1）
- **海报 `3:4` 肖像框与 `16:9` 场景框在 RTL（`ar`）下的镜像裁切**：`poster.js` 必须按 `aspect-ratio` 等比 `cover` 绘制并关闭 `imageSmoothingEnabled`，防止人物头顶被裁或拉伸变形。（Pinned in Task 2 & Task 5）
- **单张像素 PNG 超过 `400 KB` / `180 KB`**：像素风色彩收敛，优先无损/低抖动 256 色调色板（`dither: 0` 保留利落像素簇），仅在仍超限时逐级缩减色数（224 → 192 → 160）并在无法达标时严格抛错。（Pinned in Task 1）

## File Structure

- Create: `scripts/art_prompts_v6.json` — `24` 官员 + `140` 事件完整结构化英文 prompt（含 `batch`、`key`、`eraLight`、`prompt`）。
- Create: `scripts/audit_art_v6.mjs` — `sharp` 离线批量 QA 审计脚本（尺寸、字节、四角炭灰均值/饱和度、像素标准差、8×8 aHash 相似度、白边检测，输出紧凑纯文本表）。
- Modify: `scripts/pack_atlas.mjs` — `cleanPortrait` `mode: 'charcoal-frame'`（`480×640`, `<= 180 KB`）、`packEventBanner`（`1024×576`, `<= 400 KB`）、`dither: 0` 像素保真压图、`--manifest-out` 更新 `assets/events/manifest.json`、`--prompts scripts/art_prompts_v6.json`。
- Modify: `scripts/validate_events.mjs` — 新增 `--stage v6`（同步更新 `--stage m2` 指向 `140` × `1024×576` + `24` × `480×640` 炭灰四角检查 + SHA/aHash 去重）。
- Modify: `css/{main,newspaper,dq-theme}.css`, `js/ui/{mood_view,newspaper,poster,atlas}.js` — `3:4` 炭灰底像素肖像框、`16:9` 像素插画槽、`image-rendering: pixelated`。
- Overwrite/Create: `assets/officials/*.png`（24 张 `480×640`）、`assets/events/*.png`（140 张 `1024×576`）、`assets/events/manifest.json`（`140/140`）。
- Modify: `tests/pack_atlas.test.mjs`, `tests/validators.test.mjs` — 对齐 `480×640` 炭灰模式与 `1024×576` 140 图校验。

---

### Task 1: Upgrade `pack_atlas.mjs`, `validate_events.mjs --stage v6`, `audit_art_v6.mjs` & `art_prompts_v6.json`

**Files:**
- Create: `scripts/art_prompts_v6.json`
- Create: `scripts/audit_art_v6.mjs`
- Modify: `scripts/pack_atlas.mjs:812-843`, `scripts/pack_atlas.mjs:1010-1059`, `scripts/pack_atlas.mjs:1310-1403`
- Modify: `scripts/validate_events.mjs:422-490`, `scripts/validate_events.mjs:615-715`
- Test: `tests/pack_atlas.test.mjs`, `tests/validators.test.mjs`

**Interfaces:**
- Consumes: `EVENT_ILLUSTRATION_KEYS` (140), `3rd/doc/char-prompt.txt`, `3rd/doc/event-prompt.txt`
- Produces:
  - `cleanPortrait({ inputPath, outputPng, width = 480, height = 640, mode = 'charcoal-frame', maxBytes = 180 * 1024 })` (when `mode === 'chroma-key'`, keeps legacy transparent square behavior).
  - `packEventBanner({ inputPath, outputPng, width = 1024, height = 576, maxBytes = 400 * 1024, pixelArt = true })` (cover-crop to 16:9, low-dither palette cascade `dither: 0`).
  - `node scripts/audit_art_v6.mjs --only officials|events|all` printing pass/fail counts + flagged outlier filenames only.
  - `node scripts/validate_events.mjs --stage v6 [--only officials|events|map|atlases]` checking exact sizes, byte caps, charcoal corners (`max <= 85 && max - min <= 28`), non-blank variance, and unique SHA-256 + 8×8 aHash (`hamming > 2`).
  - `scripts/art_prompts_v6.json` with exact `24` officials + `140` events (`batch: 'officials' | 'disaster' | 'economy' | 'politics' | 'war' | 'diplomacy' | 'tech' | 'weird'`).

- [ ] **Step 1: Write failing tests in `tests/pack_atlas.test.mjs` & `tests/validators.test.mjs`**

Assert:
1. `art_prompts_v6.json` matches 100% of `24` `role_variant` keys and `140` `EVENT_ILLUSTRATION_KEYS`, every prompt forbids text/UI/blur/smooth gradients, and officials mention `flat charcoal background` & `3:4` while events mention `16:9 widescreen`.
2. `cleanPortrait(..., { mode: 'charcoal-frame' })` outputs exact `480×640` PNG `<= 180 KB` preserving charcoal corners (`#26282e`) while `mode: 'chroma-key'` still outputs transparent corners.
3. `packEventBanner` outputs exact `1024×576` PNG `<= 400 KB`.
4. `validate_events --stage v6` (on temp dir) rejects wrong dimensions (`512×512` / `1024×640`), bright non-charcoal portrait corner (`#ffffff`), and duplicate event PNG files.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/pack_atlas.test.mjs tests/validators.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement `pack_atlas.mjs` modes, `audit_art_v6.mjs`, `--stage v6` validator, and author `scripts/art_prompts_v6.json`**

Keep each of the `24` official prompts faithfully anchored to `char-prompt.txt`'s exact rendering block (16-bit JRPG crisp pixel art, square-pixel grid, deliberate pixel clusters, dark navy and brown outlines, stepped shadows, warm highlights, flat charcoal background, top of hair to waist, slight 3/4 turn, margin above hair, both shoulders inside frame), replacing the swordsman with satirical statecraft attire/props tailored per `role × variant`.

Keep each of the `140` event prompts faithfully anchored to `event-prompt.txt`'s exact 3-layer composition & rendering block (16:9 widescreen colorful 16-bit JRPG story illustration, eye-level medium-wide 3/4 view, foreground characters + readable prop + mid-ground framing + distant connecting landmark, square-pixel grid, crisp pixel clusters, stepped shading, no dialogue boxes/captions/readable lettering/UI/motion lines/blur/smooth gradients).

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/pack_atlas.test.mjs tests/validators.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add scripts/pack_atlas.mjs scripts/audit_art_v6.mjs scripts/validate_events.mjs scripts/art_prompts_v6.json tests/pack_atlas.test.mjs tests/validators.test.mjs
git commit -m "feat(art-pipeline): add v6 3:4 charcoal portrait, 16:9 pixel banner, aHash audit, and 164 prompts"
```

---

### Task 2: UI & Poster Container Adaptation (`3:4` Portrait Frame & `16:9` Event Slot)

**Files:**
- Modify: `css/main.css`, `css/newspaper.css`, `css/dq-theme.css`
- Modify: `js/ui/mood_view.js`, `js/ui/newspaper.js`, `js/ui/poster.js`, `js/ui/atlas.js`
- Test: `tests/i18n_and_ui_core.test.mjs`, `tests/i18n_m3.test.mjs`

**Interfaces:**
- Consumes: `480×640` official PNGs & `1024×576` event PNGs
- Produces: Pure logical CSS pixel-framed `3:4` official portraits (`background: #26282e; object-fit: cover; object-position: 50% 15%; image-rendering: pixelated`), `16:9` event illustrations (`aspect-ratio: 16 / 9; image-rendering: pixelated`), and `poster.js` `3:4` framed portrait + `16:9` banner with `ctx.imageSmoothingEnabled = false`.

- [ ] **Step 1: Update inline SVG placeholder viewBoxes in `atlas.js` (`640×360` 16:9 & `240×320` 3:4 charcoal)**

Keep offline/M1 fallback aspect ratios identical to v6 PNGs so layout never shifts.

- [ ] **Step 2: Update CSS containers (`main.css`, `newspaper.css`, `dq-theme.css`) with pure logical properties**

Apply double-pixel dark/brass RPG border frame around `.official-portrait-wrap` & `.newspaper-official-portrait`, `aspect-ratio: 3 / 4`, `background: #26282e`, and remove legacy drop-shadow intended for transparent busts. Set `.newspaper-art-slot` & scene banner art overlay to `aspect-ratio: 16 / 9` with `image-rendering: pixelated`.

- [ ] **Step 3: Update `poster.js` `safeDrawImage` cover-crop math for `16:9` event banner & `3:4` portrait box**

Top-bias portrait crop (`0.15`), add crisp charcoal backing + brass pixel frame, restore `ctx.imageSmoothingEnabled = true` after drawing pixel art so text remains crisp.

- [ ] **Step 4: Run tests & verify zero physical `left`/`right` CSS**

Run: `node --test tests/i18n_and_ui_core.test.mjs tests/i18n_m3.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add css js/ui tests
git commit -m "feat(ui): adapt official frames to 3:4 charcoal pixel portraits and events to 16:9 banners"
```

---

### Task 3: Generate, Pack & QA All `24` Official Pixel Portraits (`Batch 0`)

**Files:**
- Overwrite: `assets/officials/{finance,military,interior,diplomacy,tech,broker}_{east_asia,western,mena_south_asia,africa_latam}.png` (24 files, `480×640`, `<= 180 KB`)
- Local scratch (gitignored): `assets/raw/v6/officials/*.jpg`

- [ ] **Step 1: Dispatch `image-generator` subagents in parallel waves (6–8 concurrent) for all 24 official prompts**

Read prompts verbatim from `scripts/art_prompts_v6.json` (`batch === 'officials'`). Copy returned artifact `.jpg` files into `assets/raw/v6/officials/{role}_{variant}.jpg`.

- [ ] **Step 2: Pack all 24 portraits via `pack_atlas.mjs`**

Run: `node scripts/pack_atlas.mjs --only officials --raw-dir assets/raw/v6 --mode charcoal-frame`

- [ ] **Step 3: Run `sharp` numeric audit + text-only visual spot-check subagent**

Run: `node scripts/audit_art_v6.mjs --only officials && node scripts/validate_events.mjs --stage v6 --only officials`
Dispatch 1 isolated subagent to visually inspect a sample (and any portrait flagged with corner luminance `> 75` or unusual aspect) and return **text-only** findings (NO image reads in main session). Regenerate any failed/off-style portraits until 24/24 pass.

- [ ] **Step 4: Commit 24 portraits**

```bash
git add assets/officials/*.png
git commit -m "art(officials): refresh all 24 cabinet portraits in 3:4 16-bit charcoal pixel art"
```

---

### Task 4: Generate, Pack & QA All `140` Event Pixel Illustrations (`Batches 1–7`)

**Files:**
- Overwrite/Create: `assets/events/{category}_{subtype}.png` (`140` files, `1024×576`, `<= 400 KB`)
- Modify: `assets/events/manifest.json` (update incrementally -> `140/140`)
- Local scratch (gitignored): `assets/raw/v6/events/*.jpg`

- [ ] **Step 1: Wave 1 — `disaster` (20) + `economy` (20) = 40 images**

Generate via parallel `image-generator` calls (batch concurrency 6–10), copy `.jpg` into `assets/raw/v6/events/`, pack via `node scripts/pack_atlas.mjs --only events --batch disaster,economy --raw-dir assets/raw/v6`, audit via `node scripts/audit_art_v6.mjs --only events --batch disaster,economy`, fix any outliers, commit checkpoint.

- [ ] **Step 2: Wave 2 — `politics` (20) + `war` (20) = 40 images**

Same parallel generate -> copy -> pack -> `audit_art_v6` -> spot-check outlier regeneration -> commit checkpoint.

- [ ] **Step 3: Wave 3 — `diplomacy` (20) + `tech` (20) = 40 images**

Same parallel generate -> copy -> pack -> `audit_art_v6` -> spot-check outlier regeneration -> commit checkpoint.

- [ ] **Step 4: Wave 4 — `weird` (20) + finalize `assets/events/manifest.json` (`140/140`)**

Same parallel generate -> copy -> pack -> write full 140-key `assets/events/manifest.json` -> run full cross-set uniqueness & QA audit:
Run: `node scripts/audit_art_v6.mjs --only events && node scripts/validate_events.mjs --stage v6 --only events`
Expected: `140/140` exact `1024×576`, `<= 400 KB`, `0` blank/white-border outliers, `0` SHA-256 duplicates, `0` aHash collisions (`hamming <= 2`). Dispatch 1 text-only subagent to spot-check 1–2 samples per category for readable-text leaks or style drift; regenerate any offending image before committing.

- [ ] **Step 5: Commit Wave 4 + finalized manifest**

Update repo-level asset assertion in `tests/validators.test.mjs` to assert full `stage: 'v6'` (140 × `1024×576` + 24 × `480×640` charcoal portraits).

```bash
git add assets/events/*.png assets/events/manifest.json tests/validators.test.mjs
git commit -m "art(events): complete all 140 16:9 16-bit pixel-art event illustrations"
```

---

### Task 5: Final v6 Whole-Project Verification & `README.md` Sync

**Files:**
- Modify: `README.md` (update counts: `5,476` events, `140` event types/illustrations, `480×640` 3:4 & `1024×576` 16:9 pixel art, `one-in-8b` pacing, 193-nation detailed end screen)

- [ ] **Step 1: Run complete automated verification matrix**

Run:
- `npm test`
- `node scripts/validate_events.mjs --stage v6`
- `node scripts/validate_i18n.mjs --stage m3`
- `npm run sim:headless`
- `du -sh assets/events/ assets/officials/ js/i18n/locales/`
Expected: 100% PASS, 0 errors, 0 warnings, `8/8` macro gates + `Gate 9` pacing, `sim_headless <= 75s`.

- [ ] **Step 2: Headless Chrome 157 full multi-lang E2E regression (`zh-CN, en, ar, de, hi, ru`)**

Verify at `1280×800` and `390×844`:
- 13/13 `<option>` languages load cleanly;
- 3-column game layout renders crisp `3:4` charcoal official portraits & `16:9` event banners;
- `0` fallback hits to `${category}_other.png` when sampling newly added subtypes;
- `0` console/JS/HTTP 4xx-5xx errors; `0` horizontal overflow (incl. `ar` RTL & `de` mobile);
- End-screen 193-nation 7-dim table + dynamic review + `1080×1440` PNG poster export succeeds in all 6 tested langs.

- [ ] **Step 3: Sync `README.md` counts & check `git status` (verify zero `assets/raw/` or `3rd/` tracked)**

Run: `git status --short && git ls-files assets/raw 3rd`
Expected: `assets/raw` and `3rd` empty.

- [ ] **Step 4: Commit final `README.md` sync**

```bash
git add README.md
git commit -m "docs: update README.md metrics and features for World 2100 v6 overhaul"
```
