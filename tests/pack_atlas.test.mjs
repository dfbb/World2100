import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

import { EVENT_ILLUSTRATION_KEYS, LEGACY_EVENT_ILLUSTRATION_KEYS } from '../js/data/events/index.js';
import { MOOD_KEYS } from '../js/engine/mood.js';
import {
  removeChromaKeyBfs,
  resolveRawInput,
  packGridAtlas,
  cleanPortrait,
  packUiAtlas,
  packEventBanner,
  packWorldMap,
  main as packAtlasMain,
  ATLAS_KEY_SETS,
  OFFICIAL_ROLES,
  OFFICIAL_VARIANTS,
  UI_SLICE_KEYS,
} from '../scripts/pack_atlas.mjs';
import { validateEvents } from '../scripts/validate_events.mjs';

function makeTempDir(prefix = 'world2100-pack-atlas-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function setPixel(buf, width, x, y, r, g, b, a = 255) {
  const idx = (y * width + x) * 4;
  buf[idx] = r;
  buf[idx + 1] = g;
  buf[idx + 2] = b;
  buf[idx + 3] = a;
}

function fillRect(buf, width, height, x0, y0, w, h, rgba) {
  const [r, g, b, a = 255] = rgba;
  const xEnd = Math.min(width, x0 + w);
  const yEnd = Math.min(height, y0 + h);
  for (let y = Math.max(0, y0); y < yEnd; y += 1) {
    for (let x = Math.max(0, x0); x < xEnd; x += 1) {
      setPixel(buf, width, x, y, r, g, b, a);
    }
  }
}

function fillCircle(buf, width, height, cx, cy, radius, rgba) {
  const [r, g, b, a = 255] = rgba;
  const r2 = radius * radius;
  for (let y = Math.max(0, Math.floor(cy - radius)); y <= Math.min(height - 1, Math.ceil(cy + radius)); y += 1) {
    for (let x = Math.max(0, Math.floor(cx - radius)); x <= Math.min(width - 1, Math.ceil(cx + radius)); x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) {
        setPixel(buf, width, x, y, r, g, b, a);
      }
    }
  }
}

describe('scripts/pack_atlas.mjs', () => {
  it('strips #FF00FF magenta background via BFS, centers +-12px shifted 4x4 grid icons, and writes 1024x1024 RGBA + JSON', async () => {
    const tmpDir = makeTempDir();
    try {
      const W = 1024;
      const H = 1024;
      const raw = Buffer.alloc(W * H * 4);
      fillRect(raw, W, H, 0, 0, W, H, [255, 0, 255, 255]);

      for (let row = 0; row < 4; row += 1) {
        for (let col = 0; col < 4; col += 1) {
          const idx = row * 4 + col;
          const dx = col % 2 === 0 ? -12 : 12;
          const dy = row % 2 === 0 ? -12 : 12;
          const cx = col * 256 + 128 + dx;
          const cy = row * 256 + 128 + dy;

          // Dark DQ outline + bright colored fill + enclosed white highlight
          const color = [
            40 + ((idx * 37) % 180),
            60 + ((idx * 71) % 170),
            50 + ((idx * 97) % 180),
            255,
          ];
          fillCircle(raw, W, H, cx, cy, 74, [28, 18, 14, 255]);
          fillCircle(raw, W, H, cx, cy, 66, color);
          fillCircle(raw, W, H, cx - 18, cy - 18, 12, [255, 255, 255, 255]);
        }
      }

      const inputPath = path.join(tmpDir, 'raw_moods.png');
      const outputPng = path.join(tmpDir, 'icons_moods.png');
      const outputJson = path.join(tmpDir, 'icons_moods.json');
      await sharp(raw, { raw: { width: W, height: H, channels: 4 } }).png().toFile(inputPath);

      const manifest = await packGridAtlas({
        inputPath,
        outputPng,
        outputJson,
        cols: 4,
        rows: 4,
        cellSize: 256,
        keys: MOOD_KEYS,
      });

      assert.equal(manifest.width, 1024);
      assert.equal(manifest.height, 1024);
      assert.equal(Object.keys(manifest.frames).length, 16);

      const savedJson = JSON.parse(fs.readFileSync(outputJson, 'utf8'));
      assert.equal(savedJson.width, 1024);
      assert.equal(savedJson.height, 1024);

      const outImg = sharp(outputPng);
      const meta = await outImg.metadata();
      assert.equal(meta.width, 1024);
      assert.equal(meta.height, 1024);
      assert.equal(meta.hasAlpha, true);

      const { data, info } = await outImg.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      assert.equal(info.width, 1024);
      assert.equal(info.height, 1024);

      const cornerCoords = [
        [0, 0],
        [1023, 0],
        [0, 1023],
        [1023, 1023],
      ];
      for (const [cx, cy] of cornerCoords) {
        assert.equal(data[(cy * 1024 + cx) * 4 + 3], 0, `Corner (${cx},${cy}) alpha must be 0`);
      }

      for (let i = 0; i < MOOD_KEYS.length; i += 1) {
        const key = MOOD_KEYS[i];
        const col = i % 4;
        const row = Math.floor(i / 4);
        const frame = savedJson.frames[key];
        assert.deepEqual(frame, { x: col * 256, y: row * 256, w: 256, h: 256 });

        // Cell corners must be transparent
        for (const [ox, oy] of [[0, 0], [255, 0], [0, 255], [255, 255]]) {
          const px = frame.x + ox;
          const py = frame.y + oy;
          assert.equal(data[(py * 1024 + px) * 4 + 3], 0, `Cell ${key} corner (${ox},${oy}) must be transparent`);
        }

        // Centroid of opaque pixels inside cell must be centered within < 8px of (127.5, 127.5)
        let sumX = 0;
        let sumY = 0;
        let count = 0;
        let whiteInnerCount = 0;
        for (let y = 0; y < 256; y += 1) {
          for (let x = 0; x < 256; x += 1) {
            const o = ((frame.y + y) * 1024 + (frame.x + x)) * 4;
            const a = data[o + 3];
            if (a > 128) {
              sumX += x;
              sumY += y;
              count += 1;
              if (data[o] > 240 && data[o + 1] > 240 && data[o + 2] > 240) {
                whiteInnerCount += 1;
              }
            }
          }
        }
        assert.ok(count > 5000, `Cell ${key} must have non-empty icon pixels`);
        assert.ok(whiteInnerCount > 100, `Cell ${key} enclosed white highlight must stay opaque`);
        const centroidX = sumX / count;
        const centroidY = sumY / count;
        const dist = Math.hypot(centroidX - 127.5, centroidY - 127.5);
        assert.ok(dist < 8, `Cell ${key} centroid (${centroidX.toFixed(1)}, ${centroidY.toFixed(1)}) off-center by ${dist.toFixed(2)}px`);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('removeChromaKeyBfs strips outer #FFFFFF without removing enclosed white inside dark outline', () => {
    const W = 128;
    const H = 128;
    const raw = Buffer.alloc(W * H * 4);
    fillRect(raw, W, H, 0, 0, W, H, [255, 255, 255, 255]);
    fillCircle(raw, W, H, 64, 64, 40, [24, 18, 16, 255]);
    fillCircle(raw, W, H, 64, 64, 28, [255, 255, 255, 255]);

    const cleaned = removeChromaKeyBfs(raw, W, H, { bgTolerance: 40 });
    assert.equal(cleaned[3], 0, 'Outer corner must be transparent');
    assert.equal(cleaned[((H - 1) * W + (W - 1)) * 4 + 3], 0, 'Bottom-right corner must be transparent');
    assert.equal(cleaned[(64 * W + 64) * 4 + 3], 255, 'Enclosed white center must stay opaque');
  });

  it('resolves .jpg raw inputs and cleanly keys JPEG-compressed #FF00FF portraits to 512x512 transparent PNG without magenta halo', async () => {
    const tmpDir = makeTempDir();
    try {
      const W = 640;
      const H = 640;
      const raw = Buffer.alloc(W * H * 4);
      fillRect(raw, W, H, 0, 0, W, H, [255, 0, 255, 255]);

      // Off-center Q-style bust silhouette: dark outline + skin + coat
      fillCircle(raw, W, H, 340, 260, 118, [30, 20, 16, 255]);
      fillCircle(raw, W, H, 340, 260, 108, [242, 208, 180, 255]);
      fillRect(raw, W, H, 205, 360, 270, 230, [30, 20, 16, 255]);
      fillRect(raw, W, H, 215, 370, 250, 210, [34, 78, 59, 255]);

      const rawJpg = path.join(tmpDir, 'finance_east_asia.jpg');
      const outputPng = path.join(tmpDir, 'out_portrait.png');
      await sharp(raw, { raw: { width: W, height: H, channels: 4 } })
        .removeAlpha()
        .jpeg({ quality: 85 })
        .toFile(rawJpg);

      const resolved = resolveRawInput(tmpDir, 'finance_east_asia');
      assert.equal(resolved, rawJpg);

      await cleanPortrait({ inputPath: resolved, outputPng, size: 512 });

      const stat = fs.statSync(outputPng);
      assert.ok(stat.size <= 180 * 1024, `Portrait size ${stat.size} exceeds 180 KB`);

      const outImg = sharp(outputPng);
      const meta = await outImg.metadata();
      assert.equal(meta.width, 512);
      assert.equal(meta.height, 512);
      assert.equal(meta.hasAlpha, true);

      const { data } = await outImg.ensureAlpha().raw().toBuffer({ resolveWithObject: true });

      // All 4 corners + bottom-right mood badge corner margin must have alpha === 0
      for (const [cx, cy] of [[0, 0], [511, 0], [0, 511], [511, 511], [500, 500], [10, 500]]) {
        assert.equal(data[(cy * 512 + cx) * 4 + 3], 0, `Corner (${cx},${cy}) alpha must be 0`);
      }

      // Verify zero visible magenta halo pixels survive on outer boundary
      let magentaHaloCount = 0;
      let opaqueCount = 0;
      for (let i = 0; i < 512 * 512; i += 1) {
        const o = i * 4;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const a = data[o + 3];
        if (a > 128) opaqueCount += 1;
        if (a > 64 && r > 180 && b > 180 && g < 80) {
          magentaHaloCount += 1;
        }
      }
      assert.ok(opaqueCount > 20000, 'Portrait must preserve opaque character body');
      assert.equal(magentaHaloCount, 0, `Expected zero magenta halo pixels, found ${magentaHaloCount}`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('packs 5x2 UI sheet into 2048x1024 transparent ui_dq_atlas.png + JSON with frames and nineSlice metadata', async () => {
    const tmpDir = makeTempDir();
    try {
      const W = 2048;
      const H = 1024;
      const raw = Buffer.alloc(W * H * 4);
      fillRect(raw, W, H, 0, 0, W, H, [255, 0, 255, 255]);

      const cellW = Math.floor(W / 5);
      const cellH = Math.floor(H / 2);
      for (let i = 0; i < UI_SLICE_KEYS.length; i += 1) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const key = UI_SLICE_KEYS[i];
        const x0 = col * cellW + 32;
        const y0 = row * cellH + (key === 'progress_frame' || key === 'progress_fill' ? 180 : 60);
        const bw = key === 'scrollbar_thumb' ? 90 : cellW - 72;
        const bh = key === 'progress_frame' || key === 'progress_fill' ? 76 : cellH - 130;
        fillRect(raw, W, H, x0, y0, bw, bh, [28, 60, 140, 255]);
        fillRect(raw, W, H, x0 + 8, y0 + 8, bw - 16, bh - 16, [230, 195, 95, 255]);
      }

      const inputPath = path.join(tmpDir, 'ui_raw.png');
      const outputPng = path.join(tmpDir, 'ui_dq_atlas.png');
      const outputJson = path.join(tmpDir, 'ui_dq_atlas.json');
      await sharp(raw, { raw: { width: W, height: H, channels: 4 } }).png().toFile(inputPath);

      const manifest = await packUiAtlas({ inputPath, outputPng, outputJson });
      assert.equal(manifest.width, 2048);
      assert.equal(manifest.height, 1024);

      const meta = await sharp(outputPng).metadata();
      assert.equal(meta.width, 2048);
      assert.equal(meta.height, 1024);
      assert.equal(meta.hasAlpha, true);

      const saved = JSON.parse(fs.readFileSync(outputJson, 'utf8'));
      for (const key of UI_SLICE_KEYS) {
        const rect = saved.frames[key];
        assert.ok(rect, `Missing UI frame ${key}`);
        assert.ok(rect.x >= 0 && rect.y >= 0 && rect.w > 0 && rect.h > 0);
        assert.ok(rect.x + rect.w <= 2048 && rect.y + rect.h <= 1024);
      }
      assert.ok(saved.nineSlice?.panel_blue_9slice, 'Missing nineSlice for panel_blue_9slice');
      assert.ok(saved.nineSlice?.scroll_parchment_9slice, 'Missing nineSlice for scroll_parchment_9slice');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('resizes and compresses event banners (default 1024x576 <= 400 KB, explicit 1024x640 override) and world map (1600x900 <= 600 KB)', async () => {
    const tmpDir = makeTempDir();
    try {
      const evRaw = Buffer.alloc(1408 * 768 * 3);
      for (let i = 0; i < evRaw.length; i += 3) {
        evRaw[i] = (i * 13) % 256;
        evRaw[i + 1] = (i * 29) % 256;
        evRaw[i + 2] = (i * 47) % 256;
      }
      const evIn = path.join(tmpDir, 'ev_raw.jpg');
      const evOut = path.join(tmpDir, 'ev_out.png');
      const evLegacyOut = path.join(tmpDir, 'ev_legacy.png');
      await sharp(evRaw, { raw: { width: 1408, height: 768, channels: 3 } }).jpeg({ quality: 92 }).toFile(evIn);
      await packEventBanner({ inputPath: evIn, outputPng: evOut });

      const evMeta = await sharp(evOut).metadata();
      assert.equal(evMeta.width, 1024);
      assert.equal(evMeta.height, 576);
      assert.ok(fs.statSync(evOut).size <= 400 * 1024);

      await packEventBanner({
        inputPath: evIn,
        outputPng: evLegacyOut,
        width: 1024,
        height: 640,
        maxBytes: 450 * 1024,
        pixelArt: false,
      });
      const legacyMeta = await sharp(evLegacyOut).metadata();
      assert.equal(legacyMeta.width, 1024);
      assert.equal(legacyMeta.height, 640);
      assert.ok(fs.statSync(evLegacyOut).size <= 450 * 1024);

      const mapRaw = Buffer.alloc(1920 * 1080 * 3);
      for (let i = 0; i < mapRaw.length; i += 3) {
        mapRaw[i] = (i * 7) % 256;
        mapRaw[i + 1] = (i * 17) % 256;
        mapRaw[i + 2] = (i * 31) % 256;
      }
      const mapIn = path.join(tmpDir, 'map_raw.jpg');
      const mapOut = path.join(tmpDir, 'world_blur_dq.png');
      await sharp(mapRaw, { raw: { width: 1920, height: 1080, channels: 3 } }).jpeg({ quality: 92 }).toFile(mapIn);
      await packWorldMap({ inputPath: mapIn, outputPng: mapOut });

      const mapMeta = await sharp(mapOut).metadata();
      assert.equal(mapMeta.width, 1600);
      assert.equal(mapMeta.height, 900);
      assert.ok(fs.statSync(mapOut).size <= 600 * 1024);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('art_prompts.json aligns 100% with 28 event keys, 24 official role_variants, 64 icon/mood keys, and 10 UI keys', () => {
    const prompts = JSON.parse(fs.readFileSync(path.resolve('scripts/art_prompts.json'), 'utf8'));
    assert.deepEqual(Object.keys(prompts.events), [...LEGACY_EVENT_ILLUSTRATION_KEYS]);
    assert.deepEqual(Object.keys(prompts.map), ['world_blur_dq']);

    const expectedOfficials = [];
    for (const role of OFFICIAL_ROLES) {
      for (const variant of OFFICIAL_VARIANTS) {
        expectedOfficials.push(`${role}_${variant}`);
      }
    }
    assert.deepEqual(Object.keys(prompts.officials), expectedOfficials);
    assert.equal(expectedOfficials.length, 24);

    for (const [atlasName, expectedKeys] of Object.entries(ATLAS_KEY_SETS)) {
      assert.deepEqual(prompts.atlases[atlasName]?.keys, [...expectedKeys]);
    }
    assert.deepEqual(prompts.atlases.icons_moods.keys, [...MOOD_KEYS]);
    assert.deepEqual(prompts.atlases.ui_dq_atlas.keys, [...UI_SLICE_KEYS]);
    assert.match(prompts.style.negativePrompt, /real politician/i);
    assert.match(prompts.map.world_blur_dq.prompt, /ZERO country border lines/i);
  });

  it('runs CLI --all --manifest-out end-to-end on synthetic .jpg/.png raw tree and passes validateEvents({ stage: "v6" })', async () => {
    const tmpDir = makeTempDir('world2100-v6-e2e-');
    try {
      const rawDir = path.join(tmpDir, 'raw');
      const outDir = path.join(tmpDir, 'assets');
      const manifestOut = path.join(outDir, 'events', 'manifest.json');
      for (const sub of ['events', 'map', 'officials', 'atlases']) {
        fs.mkdirSync(path.join(rawDir, sub), { recursive: true });
      }

      // Generate 140 visually distinct 8x8 block patterns (guaranteed pairwise aHash Hamming >= 10)
      const masks = [];
      let state = 0x9e3779b97f4a7c15n;
      const nextMask = () => {
        state = (state * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n);
        return state;
      };
      const popcnt = (x) => {
        let c = 0;
        let v = x;
        while (v > 0n) {
          v &= v - 1n;
          c += 1;
        }
        return c;
      };
      while (masks.length < EVENT_ILLUSTRATION_KEYS.length) {
        const cand = nextMask();
        const ones = popcnt(cand);
        if (ones < 20 || ones > 44) continue;
        if (masks.every((m) => popcnt(m ^ cand) >= 12)) masks.push(cand);
      }

      await Promise.all(EVENT_ILLUSTRATION_KEYS.map(async (key, idx) => {
        const tiny = Buffer.alloc(8 * 8 * 3);
        const mask = masks[idx];
        for (let i = 0; i < 64; i += 1) {
          const hi = ((mask >> BigInt(i)) & 1n) === 1n;
          tiny[i * 3] = hi ? 215 : 42;
          tiny[i * 3 + 1] = hi ? 175 : 58;
          tiny[i * 3 + 2] = hi ? 95 : 108;
        }
        await sharp(tiny, { raw: { width: 8, height: 8, channels: 3 } })
          .resize(128, 72, { fit: 'fill', kernel: 'nearest' })
          .png({ compressionLevel: 1 })
          .toFile(path.join(rawDir, 'events', `${key}.png`));
      }));

      await sharp({
        create: { width: 1600, height: 900, channels: 3, background: { r: 205, g: 220, b: 200 } },
      }).jpeg({ quality: 85 }).toFile(path.join(rawDir, 'map', 'world_blur_dq.jpg'));

      const offRaw = Buffer.alloc(480 * 640 * 4);
      fillRect(offRaw, 480, 640, 0, 0, 480, 640, [38, 40, 46, 255]);
      fillCircle(offRaw, 480, 640, 240, 210, 96, [24, 30, 56, 255]);
      fillCircle(offRaw, 480, 640, 240, 210, 88, [235, 195, 165, 255]);
      fillRect(offRaw, 480, 640, 120, 315, 240, 290, [48, 92, 148, 255]);
      const offJpgBuf = await sharp(offRaw, { raw: { width: 480, height: 640, channels: 4 } })
        .removeAlpha()
        .jpeg({ quality: 88 })
        .toBuffer();
      for (const role of OFFICIAL_ROLES) {
        for (const variant of OFFICIAL_VARIANTS) {
          fs.writeFileSync(path.join(rawDir, 'officials', `${role}_${variant}.jpg`), offJpgBuf);
        }
      }

      const gridRaw = Buffer.alloc(1024 * 1024 * 4);
      fillRect(gridRaw, 1024, 1024, 0, 0, 1024, 1024, [255, 0, 255, 255]);
      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          fillCircle(gridRaw, 1024, 1024, c * 256 + 128, r * 256 + 128, 70, [22, 20, 18, 255]);
          fillCircle(gridRaw, 1024, 1024, c * 256 + 128, r * 256 + 128, 60, [60, 150, 220, 255]);
        }
      }
      const gridPngBuf = await sharp(gridRaw, { raw: { width: 1024, height: 1024, channels: 4 } }).png().toBuffer();
      for (const atlasName of Object.keys(ATLAS_KEY_SETS)) {
        fs.writeFileSync(path.join(rawDir, 'atlases', `${atlasName}.png`), gridPngBuf);
      }

      const uiRaw = Buffer.alloc(2048 * 1024 * 4);
      fillRect(uiRaw, 2048, 1024, 0, 0, 2048, 1024, [255, 0, 255, 255]);
      const cellW = Math.floor(2048 / 5);
      const cellH = Math.floor(1024 / 2);
      for (let i = 0; i < UI_SLICE_KEYS.length; i += 1) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        fillRect(uiRaw, 2048, 1024, col * cellW + 30, row * cellH + 40, cellW - 60, cellH - 80, [20, 55, 130, 255]);
      }
      await sharp(uiRaw, { raw: { width: 2048, height: 1024, channels: 4 } })
        .png()
        .toFile(path.join(rawDir, 'atlases', 'ui_dq_atlas.png'));

      const exitCode = await packAtlasMain([
        '--all',
        '--raw-dir', rawDir,
        '--out-dir', outDir,
        '--manifest-out', manifestOut,
      ]);
      assert.equal(exitCode, 0);

      const v6Check = validateEvents({ stage: 'v6', assetsDir: outDir });
      assert.equal(v6Check.ok, true, `Expected v6 validation pass, got: ${v6Check.errors.join('; ')}`);

      // Legacy chroma-key CLI mode still outputs transparent 512x512 portraits
      const legacyOut = path.join(tmpDir, 'legacy_assets');
      const legacyRaw = path.join(tmpDir, 'legacy_raw');
      fs.mkdirSync(path.join(legacyRaw, 'officials'), { recursive: true });
      const mRaw = Buffer.alloc(512 * 512 * 4);
      fillRect(mRaw, 512, 512, 0, 0, 512, 512, [255, 0, 255, 255]);
      fillCircle(mRaw, 512, 512, 256, 230, 110, [235, 195, 165, 255]);
      const mPng = await sharp(mRaw, { raw: { width: 512, height: 512, channels: 4 } }).png().toBuffer();
      for (const role of OFFICIAL_ROLES) {
        for (const variant of OFFICIAL_VARIANTS) {
          fs.writeFileSync(path.join(legacyRaw, 'officials', `${role}_${variant}.png`), mPng);
        }
      }
      const legacyCode = await packAtlasMain([
        '--only', 'officials',
        '--mode', 'chroma-key',
        '--raw-dir', legacyRaw,
        '--out-dir', legacyOut,
      ]);
      assert.equal(legacyCode, 0);
      assert.equal(validateEvents({ stage: 'm2', only: 'officials', assetsDir: legacyOut }).ok, true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('segments 4x4 grid with asymmetric outer padding and cross-quarter-line shifted icons cleanly via valleys', async () => {
    const tmpDir = makeTempDir('world2100-valley-grid-');
    try {
      const W = 1200;
      const H = 1200;
      const raw = Buffer.alloc(W * H * 4);
      fillRect(raw, W, H, 0, 0, W, H, [255, 0, 255, 255]);

      // Asymmetric outer padding (left ~140, top ~110) and Row 1 Col 0 shifted past W/4=300 up to x=340,
      // separated by clear magenta gutter before Col 1 at x=375..520
      const rowCentersY = [190, 440, 710, 980];
      const colCentersByRow = [
        [210, 460, 720, 990],
        [270, 470, 730, 1000], // Col 0 spans 200..340, crossing W/4=300!
        [210, 465, 725, 995],
        [215, 475, 735, 1010],
      ];

      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          const cx = colCentersByRow[r][c];
          const cy = rowCentersY[r];
          fillCircle(raw, W, H, cx, cy, 70, [20, 18, 16, 255]);
          fillCircle(raw, W, H, cx, cy, 60, [40 + c * 40, 180 - r * 30, 210, 255]);
        }
      }

      const inputPath = path.join(tmpDir, 'asymmetric_grid.png');
      const outputPng = path.join(tmpDir, 'packed.png');
      const outputJson = path.join(tmpDir, 'packed.json');
      await sharp(raw, { raw: { width: W, height: H, channels: 4 } }).png().toFile(inputPath);

      const manifest = await packGridAtlas({
        inputPath,
        outputPng,
        outputJson,
        cols: 4,
        rows: 4,
        cellSize: 256,
        keys: MOOD_KEYS,
      });

      const { data } = await sharp(outputPng).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      for (const [key, r] of Object.entries(manifest.frames)) {
        let sumX = 0;
        let sumY = 0;
        let count = 0;
        let borderTouch = 0;
        for (let y = 0; y < r.h; y += 1) {
          for (let x = 0; x < r.w; x += 1) {
            const a = data[((r.y + y) * 1024 + (r.x + x)) * 4 + 3];
            if (a > 128) {
              sumX += x;
              sumY += y;
              count += 1;
              if (x === 0 || x === r.w - 1 || y === 0 || y === r.h - 1) borderTouch += 1;
            }
          }
        }
        assert.ok(count > 8000, `Cell ${key} lost foreground pixels (${count})`);
        assert.equal(borderTouch, 0, `Cell ${key} touched border (${borderTouch}px)`);
        const dist = Math.hypot(sumX / count - 127.5, sumY / count - 127.5);
        assert.ok(dist < 8, `Cell ${key} centroid drifted by ${dist.toFixed(2)}px`);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('segments 5x2 UI sheet with bottom-row items shifted across nominal 60%/80% marks without clipping or overlap', async () => {
    const tmpDir = makeTempDir('world2100-ui-valley-');
    try {
      const W = 1376;
      const H = 768;
      const raw = Buffer.alloc(W * H * 4);
      fillRect(raw, W, H, 0, 0, W, H, [255, 0, 255, 255]);

      // Row 0: 5 roughly even widgets inside y=30..350
      const row0Boxes = [
        [20, 35, 235, 310],
        [295, 35, 245, 310],
        [570, 120, 235, 130],
        [845, 120, 235, 130],
        [1120, 120, 235, 130],
      ];
      // Row 1: ribbon_gold spans 585..935 (past 60%=825), seal_stamp spans 985..1190 (past 80%=1100), scrollbar_thumb 1264..1332
      const row1Boxes = [
        [16, 510, 240, 100],
        [295, 515, 245, 90],
        [585, 500, 350, 120],
        [985, 460, 205, 205],
        [1264, 445, 68, 260],
      ];

      const allBoxes = [...row0Boxes, ...row1Boxes];
      allBoxes.forEach(([x, y, bw, bh], i) => {
        fillRect(raw, W, H, x, y, bw, bh, [25 + (i * 21) % 200, 60 + (i * 33) % 160, 180 - (i * 15) % 120, 255]);
      });

      const inputPath = path.join(tmpDir, 'ui_shifted.png');
      const outputPng = path.join(tmpDir, 'ui_dq_atlas.png');
      const outputJson = path.join(tmpDir, 'ui_dq_atlas.json');
      await sharp(raw, { raw: { width: W, height: H, channels: 4 } }).png().toFile(inputPath);

      const manifest = await packUiAtlas({ inputPath, outputPng, outputJson });
      assert.equal(Object.keys(manifest.frames).length, 10);

      const frameList = Object.entries(manifest.frames);
      for (let i = 0; i < frameList.length; i += 1) {
        for (let j = i + 1; j < frameList.length; j += 1) {
          const [ka, a] = frameList[i];
          const [kb, b] = frameList[j];
          const overlaps = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
          assert.equal(overlaps, false, `UI frames ${ka} and ${kb} overlapped`);
        }
      }
      // Verify ribbon_gold preserved its wide aspect ratio (w > h * 2) instead of getting clipped at 60%
      const ribbon = manifest.frames.ribbon_gold;
      assert.ok(ribbon.w > ribbon.h * 2, `Expected unclipped wide ribbon_gold, got ${ribbon.w}x${ribbon.h}`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('allocates non-overlapping frames when custom UI slices omit destination x, y, w, h', async () => {
    const tmpDir = makeTempDir('world2100-ui-auto-dst-');
    try {
      const W = 1000;
      const H = 600;
      const raw = Buffer.alloc(W * H * 4);
      fillRect(raw, W, H, 0, 0, W, H, [255, 0, 255, 255]);
      fillRect(raw, W, H, 40, 40, 240, 140, [40, 90, 200, 255]);
      fillRect(raw, W, H, 340, 40, 240, 140, [200, 140, 40, 255]);
      fillRect(raw, W, H, 640, 40, 240, 140, [60, 170, 90, 255]);

      const inputPath = path.join(tmpDir, 'ui_custom_raw.png');
      const outputPng = path.join(tmpDir, 'ui_custom.png');
      const outputJson = path.join(tmpDir, 'ui_custom.json');
      await sharp(raw, { raw: { width: W, height: H, channels: 4 } }).png().toFile(inputPath);

      const manifest = await packUiAtlas({
        inputPath,
        outputPng,
        outputJson,
        slices: {
          btn_normal: { srcX: 20, srcY: 20, srcW: 280, srcH: 180 },
          btn_hover: { srcX: 320, srcY: 20, srcW: 280, srcH: 180 },
          btn_pressed: { srcX: 620, srcY: 20, srcW: 280, srcH: 180 },
        },
      });

      const entries = Object.entries(manifest.frames);
      assert.equal(entries.length, 3);
      for (let i = 0; i < entries.length; i += 1) {
        for (let j = i + 1; j < entries.length; j += 1) {
          const [ka, a] = entries[i];
          const [kb, b] = entries[j];
          const overlaps = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
          assert.equal(overlaps, false, `Auto-slotted frames ${ka} and ${kb} overlapped`);
        }
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects empty cells in packGridAtlas / packUiAtlas and fails loudly when PNG exceeds maxBytes', async () => {
    const tmpDir = makeTempDir('world2100-reject-empty-');
    try {
      // 4x4 grid with cell (col=2, row=1) missing
      const W = 1024;
      const H = 1024;
      const gridRaw = Buffer.alloc(W * H * 4);
      fillRect(gridRaw, W, H, 0, 0, W, H, [255, 0, 255, 255]);
      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          if (r === 1 && c === 2) continue;
          fillCircle(gridRaw, W, H, c * 256 + 128, r * 256 + 128, 60, [40, 120, 200, 255]);
        }
      }
      const gridIn = path.join(tmpDir, 'missing_cell.png');
      await sharp(gridRaw, { raw: { width: W, height: H, channels: 4 } }).png().toFile(gridIn);

      await assert.rejects(
        packGridAtlas({
          inputPath: gridIn,
          outputPng: path.join(tmpDir, 'out.png'),
          outputJson: path.join(tmpDir, 'out.json'),
          cols: 4,
          rows: 4,
          cellSize: 256,
          keys: MOOD_KEYS,
        }),
        /empty/i,
      );

      // UI sheet with missing bottom-right slice
      const uiRaw = Buffer.alloc(2048 * 1024 * 4);
      fillRect(uiRaw, 2048, 1024, 0, 0, 2048, 1024, [255, 0, 255, 255]);
      for (let i = 0; i < 9; i += 1) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        fillRect(uiRaw, 2048, 1024, col * 409 + 40, row * 512 + 40, 300, 300, [40, 90, 180, 255]);
      }
      const uiIn = path.join(tmpDir, 'missing_ui.png');
      await sharp(uiRaw, { raw: { width: 2048, height: 1024, channels: 4 } }).png().toFile(uiIn);

      await assert.rejects(
        packUiAtlas({
          inputPath: uiIn,
          outputPng: path.join(tmpDir, 'ui_out.png'),
          outputJson: path.join(tmpDir, 'ui_out.json'),
        }),
        /empty/i,
      );

      // Unreachable tiny maxBytes must throw instead of silently writing oversized file
      const noisy = Buffer.alloc(1024 * 640 * 3);
      for (let i = 0; i < noisy.length; i += 3) {
        noisy[i] = (i * 19) % 256;
        noisy[i + 1] = (i * 37) % 256;
        noisy[i + 2] = (i * 53) % 256;
      }
      const noisyIn = path.join(tmpDir, 'noisy.png');
      await sharp(noisy, { raw: { width: 1024, height: 640, channels: 3 } }).png().toFile(noisyIn);
      await assert.rejects(
        packEventBanner({ inputPath: noisyIn, outputPng: path.join(tmpDir, 'noisy_out.png'), maxBytes: 128 }),
        /exceeds byte budget/i,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('removeChromaKeyBfs keys enclosed #FF00FF holes inside dark rings while preserving enclosed blue-dominant violet glow', () => {
    const W = 128;
    const H = 128;
    const raw = Buffer.alloc(W * H * 4);
    fillRect(raw, W, H, 0, 0, W, H, [255, 0, 255, 255]);

    // Left dark ring enclosing a pure #FF00FF pocket (e.g. arm-torso gap)
    fillCircle(raw, W, H, 38, 64, 24, [24, 18, 16, 255]);
    fillCircle(raw, W, H, 38, 64, 14, [255, 0, 255, 255]);

    // Right dark ring enclosing a blue-dominant violet glow RGB(190, 75, 245)
    fillCircle(raw, W, H, 90, 64, 24, [24, 18, 16, 255]);
    fillCircle(raw, W, H, 90, 64, 14, [190, 75, 245, 255]);

    const cleaned = removeChromaKeyBfs(raw, W, H, { bgTolerance: 55 });
    assert.equal(cleaned[3], 0, 'Outer corner must be transparent');
    assert.equal(cleaned[(64 * W + 38) * 4 + 3], 0, 'Enclosed #FF00FF pocket must be cleared');
    assert.equal(cleaned[(64 * W + 90) * 4 + 3], 255, 'Enclosed violet glow must stay opaque');
    assert.equal(cleaned[(64 * W + 90) * 4], 190, 'Violet glow R must stay intact');
    assert.equal(cleaned[(64 * W + 90) * 4 + 2], 245, 'Violet glow B must stay intact');
  });

  it('removeChromaKeyBfs despills 50% dark-ink + 50% #FF00FF transition outline pixels with zero neutral-magenta survivors', () => {
    const W = 64;
    const H = 64;
    const raw = Buffer.alloc(W * H * 4);
    fillRect(raw, W, H, 0, 0, W, H, [255, 0, 255, 255]);

    // Outer 2px transition halo [145, 12, 148] (50% black + 50% #FF00FF), dark ink outline, and gold fill
    fillRect(raw, W, H, 16, 16, 32, 32, [145, 12, 148, 255]);
    fillRect(raw, W, H, 18, 18, 28, 28, [22, 16, 14, 255]);
    fillRect(raw, W, H, 21, 21, 22, 22, [235, 190, 50, 255]);

    const cleaned = removeChromaKeyBfs(raw, W, H, { bgTolerance: 55 });

    let neutralMagentaCount = 0;
    for (let i = 0; i < W * H; i += 1) {
      const o = i * 4;
      const r = cleaned[o];
      const g = cleaned[o + 1];
      const b = cleaned[o + 2];
      const a = cleaned[o + 3];
      if (a > 20 && Math.min(r, b) - g >= 115 && Math.abs(r - b) <= 35) {
        neutralMagentaCount += 1;
      }
    }

    assert.equal(neutralMagentaCount, 0, 'No neutral-magenta contour halo pixels may survive');
    assert.equal(cleaned[3], 0, 'Background corner must be transparent');
    assert.equal(cleaned[(32 * W + 32) * 4 + 3], 255, 'Icon interior must stay opaque');
    assert.equal(cleaned[(18 * W + 18) * 4 + 3], 255, 'Dark ink outline must stay solid');
  });

  it('art_prompts_v6.json matches 24 officials + 140 EVENT_ILLUSTRATION_KEYS with required verbatim style/negative clauses and zero unresolved placeholders', () => {
    const v6Path = path.resolve('scripts/art_prompts_v6.json');
    assert.ok(fs.existsSync(v6Path), 'scripts/art_prompts_v6.json must exist');
    const data = JSON.parse(fs.readFileSync(v6Path, 'utf8'));

    assert.equal(data.version, 6);
    assert.equal(typeof data.templates?.char, 'string');
    assert.equal(typeof data.templates?.event, 'string');
    assert.equal(data.templates.char.trim(), fs.readFileSync(path.resolve('3rd/doc/char-prompt.txt'), 'utf8').trim());
    assert.equal(data.templates.event.trim(), fs.readFileSync(path.resolve('3rd/doc/event-prompt.txt'), 'utf8').trim());

    assert.equal(Array.isArray(data.officials), true);
    assert.equal(data.officials.length, 24);
    const expectedOfficialKeys = new Set();
    for (const role of OFFICIAL_ROLES) {
      for (const variant of OFFICIAL_VARIANTS) {
        expectedOfficialKeys.add(`${role}_${variant}`);
      }
    }
    const seenOfficialKeys = new Set();
    const seenPrompts = new Set();
    const requiredCharPhrases = [
      '3:4 vertical character portrait',
      'colorful 16-bit JRPG',
      'top of the head to the waist',
      'slight three-quarter turn',
      'margin above the head',
      'both shoulders inside the frame',
      'crisp pixel art on a uniform square-pixel grid',
      'deliberate pixel clusters',
      'dark navy and brown outlines',
      'stepped shadows',
      'flat charcoal background',
      'No text, UI, border, blur, or smooth gradients.',
    ];
    for (const entry of data.officials) {
      assert.equal(entry.batch, 'officials');
      assert.equal(entry.key, `${entry.role}_${entry.variant}`);
      assert.ok(expectedOfficialKeys.has(entry.key), `Unexpected official key: ${entry.key}`);
      assert.ok(!seenOfficialKeys.has(entry.key), `Duplicate official key: ${entry.key}`);
      seenOfficialKeys.add(entry.key);
      assert.ok(!/\{\{[^}]+\}\}/.test(entry.prompt), `Unresolved placeholder in official ${entry.key}`);
      for (const phrase of requiredCharPhrases) {
        assert.ok(entry.prompt.includes(phrase), `Official ${entry.key} missing phrase: ${phrase}`);
      }
      assert.ok(!seenPrompts.has(entry.prompt), `Duplicate prompt for ${entry.key}`);
      seenPrompts.add(entry.prompt);
    }
    assert.equal(seenOfficialKeys.size, 24);

    assert.equal(Array.isArray(data.events), true);
    assert.equal(data.events.length, 140);
    assert.deepEqual(data.events.map((e) => e.key), [...EVENT_ILLUSTRATION_KEYS]);

    const batchCounts = {};
    const requiredEventPhrases = [
      'single 16:9 widescreen story illustration',
      'colorful 16-bit JRPG',
      'eye-level, medium-wide three-quarter view',
      'consistent square-pixel grid, crisp pixel clusters, stepped shading',
      'No dialogue boxes, captions, readable lettering, UI, motion lines, blur, or smooth gradients.',
    ];
    for (const entry of data.events) {
      assert.equal(entry.batch, entry.category);
      assert.equal(entry.key, `${entry.category}_${entry.subtype}`);
      assert.equal(typeof entry.eraLight, 'string');
      assert.ok(entry.eraLight.length > 0, `Missing eraLight in event ${entry.key}`);
      batchCounts[entry.batch] = (batchCounts[entry.batch] || 0) + 1;
      assert.ok(!/\{\{[^}]+\}\}/.test(entry.prompt), `Unresolved placeholder in event ${entry.key}`);
      for (const phrase of requiredEventPhrases) {
        assert.ok(entry.prompt.includes(phrase), `Event ${entry.key} missing phrase: ${phrase}`);
      }
      assert.ok(!seenPrompts.has(entry.prompt), `Duplicate prompt for ${entry.key}`);
      seenPrompts.add(entry.prompt);
    }
    for (const cat of ['disaster', 'economy', 'politics', 'war', 'diplomacy', 'tech', 'weird']) {
      assert.equal(batchCounts[cat], 20, `Expected 20 prompts in batch ${cat}, got ${batchCounts[cat]}`);
    }
  });

  it('cleanPortrait charcoal-frame outputs 480x640 <= 180 KB preserving #26282e corners & top-weighted headroom, while explicit chroma-key keeps transparent corners', async () => {
    const tmpDir = makeTempDir('world2100-portrait-v6-');
    try {
      // Tall 9:16 source (720x1280) with charcoal #26282e background and bright gold crown band near y=160 (preserved by top bias, cut off by bottom crop)
      const W = 720;
      const H = 1280;
      const tall = Buffer.alloc(W * H * 4);
      fillRect(tall, W, H, 0, 0, W, H, [38, 40, 46, 255]);
      fillRect(tall, W, H, 260, 150, 200, 70, [240, 200, 60, 255]);
      fillCircle(tall, W, H, 360, 420, 140, [230, 185, 148, 255]);
      fillRect(tall, W, H, 180, 580, 360, 420, [32, 68, 122, 255]);

      const srcPng = path.join(tmpDir, 'tall_portrait.png');
      const outCharcoal = path.join(tmpDir, 'out_charcoal.png');
      const outDefault = path.join(tmpDir, 'out_default.png');
      await sharp(tall, { raw: { width: W, height: H, channels: 4 } }).png().toFile(srcPng);

      const res = await cleanPortrait({ inputPath: srcPng, outputPng: outCharcoal, mode: 'charcoal-frame' });
      assert.equal(res.width, 480);
      assert.equal(res.height, 640);
      assert.ok(fs.statSync(outCharcoal).size <= 180 * 1024);

      const meta = await sharp(outCharcoal).metadata();
      assert.equal(meta.width, 480);
      assert.equal(meta.height, 640);

      const { data } = await sharp(outCharcoal).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      for (const [cx, cy] of [[0, 0], [479, 0], [0, 639], [479, 639]]) {
        const o = (cy * 480 + cx) * 4;
        assert.equal(data[o + 3], 255, `Charcoal corner (${cx},${cy}) must stay opaque`);
        assert.ok(Math.abs(data[o] - 38) <= 3 && Math.abs(data[o + 1] - 40) <= 3 && Math.abs(data[o + 2] - 46) <= 3,
          `Corner (${cx},${cy}) expected ~#26282e, got rgb(${data[o]},${data[o + 1]},${data[o + 2]})`);
      }

      // Verify gold crown band survived near top of 480x640 crop due to top-weighted bias
      let goldPixels = 0;
      for (let y = 20; y < 140; y += 1) {
        for (let x = 150; x < 330; x += 1) {
          const o = (y * 480 + x) * 4;
          if (data[o] > 210 && data[o + 1] > 170 && data[o + 2] < 90) goldPixels += 1;
        }
      }
      assert.ok(goldPixels > 1000, `Expected top-weighted crop to preserve gold crown band, got ${goldPixels} px`);

      // Default (neither mode nor size) also resolves to charcoal-frame 480x640
      const defRes = await cleanPortrait({ inputPath: srcPng, outputPng: outDefault });
      assert.equal(defRes.width, 480);
      assert.equal(defRes.height, 640);

      // Explicit mode: 'chroma-key' outputs transparent corners
      const magRaw = Buffer.alloc(512 * 512 * 4);
      fillRect(magRaw, 512, 512, 0, 0, 512, 512, [255, 0, 255, 255]);
      fillCircle(magRaw, 512, 512, 256, 256, 120, [50, 120, 190, 255]);
      const magIn = path.join(tmpDir, 'mag.png');
      const magOut = path.join(tmpDir, 'mag_out.png');
      await sharp(magRaw, { raw: { width: 512, height: 512, channels: 4 } }).png().toFile(magIn);
      const ckRes = await cleanPortrait({ inputPath: magIn, outputPng: magOut, mode: 'chroma-key' });
      assert.equal(ckRes.width, 512);
      assert.equal(ckRes.height, 512);
      const ckData = await sharp(magOut).ensureAlpha().raw().toBuffer();
      assert.equal(ckData[3], 0, 'Explicit chroma-key corner must be transparent');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('supports --only events --batch disaster,economy, flat fallback raw lookup, and --manifest-out sorted merge', async () => {
    const tmpDir = makeTempDir('world2100-batch-manifest-');
    try {
      const rawDir = path.join(tmpDir, 'raw');
      const outDir = path.join(tmpDir, 'assets');
      const evOutDir = path.join(outDir, 'events');
      const manifestOut = path.join(evOutDir, 'manifest.json');
      fs.mkdirSync(path.join(rawDir, 'events'), { recursive: true });
      fs.mkdirSync(evOutDir, { recursive: true });

      const sampleBuf = await sharp({
        create: { width: 320, height: 180, channels: 3, background: { r: 120, g: 160, b: 200 } },
      }).png().toBuffer();

      // Pre-existing valid PNG outside requested batch (must be preserved in manifest)
      await sharp({
        create: { width: 1024, height: 576, channels: 3, background: { r: 90, g: 110, b: 140 } },
      }).png().toFile(path.join(evOutDir, 'weird_other.png'));

      const batchKeys = EVENT_ILLUSTRATION_KEYS.filter(
        (k) => k.startsWith('disaster_') || k.startsWith('economy_'),
      );
      batchKeys.forEach((key, idx) => {
        // Put the first key directly in flat rawDir to verify flat fallback
        const dest = idx === 0
          ? path.join(rawDir, `${key}.png`)
          : path.join(rawDir, 'events', `${key}.png`);
        fs.writeFileSync(dest, sampleBuf);
      });

      const exitCode = await packAtlasMain([
        '--only', 'events',
        '--batch', 'disaster,economy',
        '--raw-dir', rawDir,
        '--out-dir', outDir,
        '--manifest-out', manifestOut,
      ]);
      assert.equal(exitCode, 0);

      const manifest = JSON.parse(fs.readFileSync(manifestOut, 'utf8'));
      assert.equal(manifest.version, 6);
      assert.equal(manifest.available.length, 41);
      assert.deepEqual(manifest.available, [...batchKeys, 'weird_other']);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('audit_art_v6.mjs produces compact pass counts and flags dimension, corner, white-border, blank, SHA-256, and aHash outliers', async () => {
    const auditMod = await import('../scripts/audit_art_v6.mjs');
    const tmpDir = makeTempDir('world2100-audit-v6-');
    try {
      fs.mkdirSync(path.join(tmpDir, 'officials'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'events'), { recursive: true });

      const offBase = Buffer.alloc(480 * 640 * 3);
      for (let y = 0; y < 640; y += 1) {
        for (let x = 0; x < 480; x += 1) {
          const o = (y * 480 + x) * 3;
          const inside = x >= 120 && x < 360 && y >= 140 && y < 580;
          offBase[o] = inside ? 210 : 38;
          offBase[o + 1] = inside ? 160 : 40;
          offBase[o + 2] = inside ? 110 : 46;
        }
      }
      let offIdx = 0;
      for (const role of OFFICIAL_ROLES) {
        for (const variant of OFFICIAL_VARIANTS) {
          const copy = Buffer.from(offBase);
          copy[(300 * 480 + 240 + offIdx) * 3] = (offIdx * 11) % 256;
          offIdx += 1;
          await sharp(copy, { raw: { width: 480, height: 640, channels: 3 } })
            .png({ compressionLevel: 1 })
            .toFile(path.join(tmpDir, 'officials', `${role}_${variant}.png`));
        }
      }

      const disasterKeys = EVENT_ILLUSTRATION_KEYS.filter((k) => k.startsWith('disaster_'));
      const masks = [];
      let st = 0x123456789abcdef1n;
      const popcnt = (v) => {
        let c = 0;
        for (let x = v; x > 0n; x &= x - 1n) c += 1;
        return c;
      };
      while (masks.length < disasterKeys.length) {
        st = (st * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n);
        if (popcnt(st) >= 22 && popcnt(st) <= 42 && masks.every((m) => popcnt(m ^ st) >= 12)) {
          masks.push(st);
        }
      }
      for (let i = 0; i < disasterKeys.length; i += 1) {
        const tiny = Buffer.alloc(8 * 8 * 3);
        for (let b = 0; b < 64; b += 1) {
          const hi = ((masks[i] >> BigInt(b)) & 1n) === 1n;
          tiny[b * 3] = hi ? 200 : 45;
          tiny[b * 3 + 1] = hi ? 165 : 65;
          tiny[b * 3 + 2] = hi ? 110 : 120;
        }
        await sharp(tiny, { raw: { width: 8, height: 8, channels: 3 } })
          .resize(1024, 576, { fit: 'fill', kernel: 'nearest' })
          .png({ compressionLevel: 1 })
          .toFile(path.join(tmpDir, 'events', `${disasterKeys[i]}.png`));
      }

      const okOff = await auditMod.auditArtV6({ only: 'officials', assetsDir: tmpDir });
      assert.equal(okOff.failCount, 0, `Expected 0 official failures: ${JSON.stringify(okOff.failures)}`);
      assert.equal(okOff.passCount, 24);
      const compactText = auditMod.formatAuditReport(okOff);
      assert.equal(compactText.split('\n').length, 1, 'Passing audit report must stay single-line compact');
      assert.ok(!compactText.includes('finance_east_asia.png'), 'Passing filenames must not bloat report');

      const okDis = await auditMod.auditArtV6({ only: 'events', batches: ['disaster'], assetsDir: tmpDir });
      assert.equal(okDis.failCount, 0, `Expected 0 disaster failures: ${JSON.stringify(okDis.failures)}`);
      assert.equal(okDis.passCount, 20);
      assert.equal(await auditMod.main(['--only', 'events', '--batch', 'disaster', '--assets-dir', tmpDir]), 0);

      // Inject warn-zone corner (rgb 80,80,80) on one official & white corner on another
      const warnBuf = Buffer.from(offBase);
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const o = (y * 480 + x) * 3;
          warnBuf[o] = 80;
          warnBuf[o + 1] = 80;
          warnBuf[o + 2] = 80;
        }
      }
      await sharp(warnBuf, { raw: { width: 480, height: 640, channels: 3 } })
        .png({ compressionLevel: 1 })
        .toFile(path.join(tmpDir, 'officials', 'finance_western.png'));

      const whiteCorner = Buffer.from(offBase);
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const o = (y * 480 + x) * 3;
          whiteCorner[o] = 255;
          whiteCorner[o + 1] = 255;
          whiteCorner[o + 2] = 255;
        }
      }
      await sharp(whiteCorner, { raw: { width: 480, height: 640, channels: 3 } })
        .png({ compressionLevel: 1 })
        .toFile(path.join(tmpDir, 'officials', 'finance_east_asia.png'));

      const badOff = await auditMod.auditArtV6({ only: 'officials', assetsDir: tmpDir });
      assert.ok(badOff.failures.some((f) => f.file.includes('finance_east_asia.png')));
      assert.ok(badOff.warnings.some((w) => w.file.includes('finance_western.png')));

      // Transparent RGBA corners (0,0,0,0) and (255,0,255,0) and tRNS palette transparency must fail auditOfficials
      const transpZeroRaw = Buffer.alloc(480 * 640 * 4);
      for (let i = 0; i < 480 * 640; i += 1) {
        transpZeroRaw[i * 4] = offBase[i * 3];
        transpZeroRaw[i * 4 + 1] = offBase[i * 3 + 1];
        transpZeroRaw[i * 4 + 2] = offBase[i * 3 + 2];
        transpZeroRaw[i * 4 + 3] = 255;
      }
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const o = (y * 480 + x) * 4;
          transpZeroRaw[o] = 0;
          transpZeroRaw[o + 1] = 0;
          transpZeroRaw[o + 2] = 0;
          transpZeroRaw[o + 3] = 0;
        }
      }
      await sharp(transpZeroRaw, { raw: { width: 480, height: 640, channels: 4 } })
        .png({ compressionLevel: 1 })
        .toFile(path.join(tmpDir, 'officials', 'military_east_asia.png'));

      const transpMagRaw = Buffer.from(transpZeroRaw);
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const o = (y * 480 + x) * 4;
          transpMagRaw[o] = 255;
          transpMagRaw[o + 1] = 0;
          transpMagRaw[o + 2] = 255;
          transpMagRaw[o + 3] = 0;
        }
      }
      await sharp(transpMagRaw, { raw: { width: 480, height: 640, channels: 4 } })
        .png({ palette: true, dither: 0, compressionLevel: 1 })
        .toFile(path.join(tmpDir, 'officials', 'military_western.png'));

      const transpAudit = await auditMod.auditOfficials({ assetsDir: tmpDir });
      assert.ok(
        transpAudit.failures.some((f) => f.file.includes('military_east_asia.png') && /transparen|alpha/i.test(f.reason)),
        `Expected transparent rgba(0,0,0,0) corner failure, got: ${JSON.stringify(transpAudit.failures)}`,
      );
      assert.ok(
        transpAudit.failures.some((f) => f.file.includes('military_western.png') && /transparen|alpha/i.test(f.reason)),
        `Expected transparent tRNS palette corner failure, got: ${JSON.stringify(transpAudit.failures)}`,
      );

      // Inject duplicate event SHA-256 + pitch-black event + white border strip + near-duplicate aHash
      fs.copyFileSync(
        path.join(tmpDir, 'events', disasterKeys[0] + '.png'),
        path.join(tmpDir, 'events', disasterKeys[1] + '.png'),
      );
      await sharp({ create: { width: 1024, height: 576, channels: 3, background: { r: 8, g: 8, b: 10 } } })
        .png({ compressionLevel: 1 })
        .toFile(path.join(tmpDir, 'events', disasterKeys[2] + '.png'));
      const borderRaw = Buffer.alloc(1024 * 576 * 3, 90);
      for (let y = 0; y < 576; y += 1) {
        for (let x = 0; x < 1024; x += 1) {
          const o = (y * 1024 + x) * 3;
          if (y < 4) {
            borderRaw[o] = 255;
            borderRaw[o + 1] = 255;
            borderRaw[o + 2] = 255;
          } else if (x > 512) {
            borderRaw[o] = 180;
            borderRaw[o + 1] = 140;
            borderRaw[o + 2] = 90;
          }
        }
      }
      await sharp(borderRaw, { raw: { width: 1024, height: 576, channels: 3 } })
        .png({ compressionLevel: 1 })
        .toFile(path.join(tmpDir, 'events', disasterKeys[3] + '.png'));

      // Near-duplicate of disasterKeys[4]: flip 1 of 64 cells (hamming = 1)
      const nearTiny = Buffer.alloc(8 * 8 * 3);
      const flipped = masks[4] ^ 1n;
      for (let b = 0; b < 64; b += 1) {
        const hi = ((flipped >> BigInt(b)) & 1n) === 1n;
        nearTiny[b * 3] = hi ? 200 : 45;
        nearTiny[b * 3 + 1] = hi ? 165 : 65;
        nearTiny[b * 3 + 2] = hi ? 110 : 120;
      }
      await sharp(nearTiny, { raw: { width: 8, height: 8, channels: 3 } })
        .resize(1024, 576, { fit: 'fill', kernel: 'nearest' })
        .png({ compressionLevel: 1 })
        .toFile(path.join(tmpDir, 'events', disasterKeys[5] + '.png'));

      const badDis = await auditMod.auditArtV6({ only: 'events', batches: ['disaster'], assetsDir: tmpDir });
      assert.ok(badDis.failures.some((f) => f.file.includes(disasterKeys[1]) && /sha-256|duplicate/i.test(f.reason)));
      assert.ok(badDis.failures.some((f) => f.file.includes(disasterKeys[2]) && /stddev|luma|blank|dark/i.test(f.reason)));
      assert.ok(badDis.failures.some((f) => f.file.includes(disasterKeys[3]) && /border/i.test(f.reason)));
      assert.ok(badDis.failures.some((f) => f.file.includes(disasterKeys[5]) && /hamming=1/i.test(f.reason)));
      assert.equal(await auditMod.main(['--only', 'events', '--batch', 'disaster', '--assets-dir', tmpDir]), 1);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('packEventBanner pixelArt quality cascade actually reduces PNG bytes below q=100 palette output to meet maxBytes', async () => {
    const tmpDir = makeTempDir('world2100-palette-cascade-');
    try {
      const w = 1024;
      const h = 576;
      const raw = Buffer.alloc(w * h * 3);
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          const o = (y * w + x) * 3;
          const band = Math.floor(y / 36);
          const jitter = ((x * 13 + y * 7) ^ (x >> 1)) % 16;
          raw[o] = Math.min(255, 40 + band * 12 + jitter);
          raw[o + 1] = Math.min(255, 60 + ((band * 37) % 140) + ((jitter * 3) >> 2));
          raw[o + 2] = Math.min(255, 90 + ((band * 53) % 130) + (jitter >> 1));
        }
      }
      const inPath = path.join(tmpDir, 'banded.png');
      const outPath = path.join(tmpDir, 'banded_out.png');
      await sharp(raw, { raw: { width: w, height: h, channels: 3 } }).png({ compressionLevel: 1 }).toFile(inPath);

      const q100Bytes = (
        await sharp(raw, { raw: { width: w, height: h, channels: 3 } })
          .png({ compressionLevel: 9, palette: true, dither: 0, effort: 9, quality: 100 })
          .toBuffer()
      ).length;
      const q20Bytes = (
        await sharp(raw, { raw: { width: w, height: h, channels: 3 } })
          .png({ compressionLevel: 9, palette: true, dither: 0, effort: 9, quality: 20 })
          .toBuffer()
      ).length;
      assert.ok(q20Bytes < q100Bytes, `Expected q20 (${q20Bytes}) < q100 (${q100Bytes})`);

      const midBudget = Math.floor((q100Bytes + q20Bytes) / 2);
      const res = await packEventBanner({ inputPath: inPath, outputPng: outPath, maxBytes: midBudget });
      assert.equal(res.width, 1024);
      assert.equal(res.height, 576);
      assert.ok(res.bytes <= midBudget, `Expected cascade bytes (${res.bytes}) <= midBudget (${midBudget})`);
      assert.ok(res.bytes < q100Bytes, `Expected cascade bytes (${res.bytes}) < q100 (${q100Bytes})`);
      assert.equal(fs.statSync(outPath).size, res.bytes);

      // Still throws strictly when budget sits below even the lowest cascade step (quality: 1)
      const q1Bytes = (
        await sharp(raw, { raw: { width: w, height: h, channels: 3 } })
          .png({ compressionLevel: 9, palette: true, dither: 0, effort: 9, quality: 1 })
          .toBuffer()
      ).length;
      await assert.rejects(
        packEventBanner({ inputPath: inPath, outputPng: path.join(tmpDir, 'too_tight.png'), maxBytes: Math.max(1, q1Bytes - 500) }),
        /exceeds byte budget/i,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects --batch officials when packing events instead of silently expanding to all 140 events', async () => {
    const tmpDir = makeTempDir('world2100-bad-batch-');
    try {
      const rawDir = path.join(tmpDir, 'raw');
      const outDir = path.join(tmpDir, 'assets');
      fs.mkdirSync(path.join(rawDir, 'events'), { recursive: true });

      const sample = await sharp({
        create: { width: 160, height: 90, channels: 3, background: { r: 80, g: 120, b: 160 } },
      }).png().toBuffer();
      fs.writeFileSync(path.join(rawDir, 'events', 'disaster_typhoon.png'), sample);

      const badCases = [
        ['--only', 'events', '--batch', 'officials', '--raw-dir', rawDir, '--out-dir', outDir],
        ['--batch', 'officials', '--only', 'events', '--raw-dir', rawDir, '--out-dir', outDir],
        ['--only', 'events', '--batch', 'officials,disaster', '--raw-dir', rawDir, '--out-dir', outDir],
        ['--only', 'officials,events', '--batch', 'officials', '--raw-dir', rawDir, '--out-dir', outDir],
      ];
      for (const argv of badCases) {
        const code = await packAtlasMain(argv);
        assert.equal(code, 1, `Expected CLI rejection for: ${argv.join(' ')}`);
      }
      assert.equal(fs.existsSync(path.join(outDir, 'events', 'disaster_typhoon.png')), false, 'Rejected CLI call must not pack any event files');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects empty CLI flag values instead of resolving cwd', async () => {
    const emptyCases = [
      ['--events', '--manifest-out='],
      ['--events', '--manifest-out', '   '],
      ['--events', '--prompts='],
      ['--events', '--raw-dir='],
      ['--events', '--out-dir='],
    ];
    for (const argv of emptyCases) {
      const code = await packAtlasMain(argv);
      assert.equal(code, 1, `Expected empty flag rejection for: ${argv.join(' ')}`);
    }
  });
});
