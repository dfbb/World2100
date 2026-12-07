import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import {
  EXPECTED_COUNT,
  MANIFEST_VERSION,
  MAX_BYTES,
  MIN_BYTES,
  OUTPUT_FORMAT,
  PILLAR_FILES,
  TARGET_HEIGHT,
  TARGET_WIDTH,
  checkCards,
  hasValidWebpHeader,
  runWithConcurrency,
} from '../scripts/pack_cards.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CARD_DATA_DIR = path.join(ROOT_DIR, 'sim', 'card');
const CARDS_OUT_DIR = path.join(ROOT_DIR, 'assets', 'cards');
const MANIFEST_PATH = path.join(CARDS_OUT_DIR, 'manifest.json');

async function readExpectedCardIds() {
  const ids = [];
  for (const filename of PILLAR_FILES) {
    const raw = await fs.readFile(path.join(CARD_DATA_DIR, filename), 'utf8');
    const arr = JSON.parse(raw);
    assert.ok(Array.isArray(arr), `${filename} must contain an array`);
    for (const card of arr) {
      ids.push(card.id);
    }
  }
  return ids.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

test('assets/cards/manifest.json matches all 112 sim/card/*.json IDs with sorted keys', async () => {
  const expectedIds = await readExpectedCardIds();
  assert.equal(expectedIds.length, EXPECTED_COUNT);
  assert.equal(new Set(expectedIds).size, EXPECTED_COUNT);

  const manifest = JSON.parse(await fs.readFile(MANIFEST_PATH, 'utf8'));
  assert.equal(manifest.version, MANIFEST_VERSION);
  assert.equal(manifest.format, OUTPUT_FORMAT);
  assert.equal(manifest.width, TARGET_WIDTH);
  assert.equal(manifest.height, TARGET_HEIGHT);
  assert.equal(manifest.count, EXPECTED_COUNT);

  const manifestKeys = Object.keys(manifest.files);
  assert.deepEqual(manifestKeys, expectedIds);

  for (const id of expectedIds) {
    const entry = manifest.files[id];
    assert.equal(entry.path, `assets/cards/${id}.webp`);
    assert.equal(Number.isInteger(entry.bytes), true, `${id} bytes must be an integer`);
    assert.ok(
      entry.bytes >= MIN_BYTES && entry.bytes <= MAX_BYTES,
      `${id} manifest bytes ${entry.bytes} out of [${MIN_BYTES}, ${MAX_BYTES}]`,
    );
  }
});

test('all 112 WebP assets exist with zero strays, valid RIFF/WEBP header, 1024x576 dims, and size in [8KB, 220KB]', async () => {
  const expectedIds = await readExpectedCardIds();
  const manifest = JSON.parse(await fs.readFile(MANIFEST_PATH, 'utf8'));

  const dirEntries = await fs.readdir(CARDS_OUT_DIR, { withFileTypes: true });
  const diskWebpIds = dirEntries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.webp'))
    .map((entry) => entry.name.slice(0, -'.webp'.length))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  assert.deepEqual(diskWebpIds, expectedIds, 'disk WebP files must exactly match expected 112 IDs');

  await runWithConcurrency(expectedIds, 8, async (id) => {
    const filePath = path.join(CARDS_OUT_DIR, `${id}.webp`);
    const buf = await fs.readFile(filePath);

    assert.equal(hasValidWebpHeader(buf), true, `${id}.webp must start with RIFF....WEBP`);
    assert.ok(
      buf.length >= MIN_BYTES && buf.length <= MAX_BYTES,
      `${id}.webp size ${buf.length} must be in [${MIN_BYTES}, ${MAX_BYTES}]`,
    );
    assert.equal(
      buf.length,
      manifest.files[id].bytes,
      `${id}.webp size must match manifest bytes`,
    );

    const meta = await sharp(buf).metadata();
    assert.equal(meta.format, OUTPUT_FORMAT, `${id}.webp format must be webp`);
    assert.equal(meta.width, TARGET_WIDTH, `${id}.webp width must be ${TARGET_WIDTH}`);
    assert.equal(meta.height, TARGET_HEIGHT, `${id}.webp height must be ${TARGET_HEIGHT}`);
  });
});

test('checkCards passes on assets/cards and fails on stray file or byte drift', async () => {
  const okReport = await checkCards({
    cardDataDir: CARD_DATA_DIR,
    outDir: CARDS_OUT_DIR,
    concurrency: 8,
  });
  assert.equal(okReport.ok, true, okReport.errors.join('\n'));
  assert.equal(okReport.checkedFiles, EXPECTED_COUNT);

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'pack-cards-test-'));
  try {
    const manifest = JSON.parse(await fs.readFile(MANIFEST_PATH, 'utf8'));
    const firstId = Object.keys(manifest.files)[0];
    await fs.copyFile(
      path.join(CARDS_OUT_DIR, `${firstId}.webp`),
      path.join(tmpDir, `${firstId}.webp`),
    );
    manifest.files[firstId].bytes += 1;
    await fs.writeFile(path.join(tmpDir, 'manifest.json'), JSON.stringify(manifest), 'utf8');
    await fs.writeFile(path.join(tmpDir, 'stray_card.webp'), Buffer.from('not-a-webp'));

    const failReport = await checkCards({
      cardDataDir: CARD_DATA_DIR,
      outDir: tmpDir,
      concurrency: 4,
    });
    assert.equal(failReport.ok, false);
    assert.ok(failReport.errors.some((msg) => msg.includes('Stray WebP file: stray_card.webp')));
    assert.ok(
      failReport.errors.some((msg) => msg.includes(`manifest.files["${firstId}"].bytes`)),
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});
