import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_CARD_DATA_DIR = path.join(ROOT_DIR, 'sim', 'card');
export const DEFAULT_SRC_DIR = path.join(ROOT_DIR, 'sim', 'card', 'img');
export const DEFAULT_OUT_DIR = path.join(ROOT_DIR, 'assets', 'cards');

export const PILLAR_FILES = Object.freeze([
  'tech.json',
  'secret.json',
  'domestic.json',
  'diplomacy.json',
]);

export const MANIFEST_VERSION = 6;
export const OUTPUT_FORMAT = 'webp';
export const TARGET_WIDTH = 1024;
export const TARGET_HEIGHT = 576;
export const EXPECTED_COUNT = 112;
export const MIN_BYTES = 8 * 1024; // 8192
export const MAX_BYTES = 220 * 1024; // 225280
export const DEFAULT_QUALITY = 84;
export const CASCADE_QUALITIES = Object.freeze([78, 72, 66, 60, 52, 44]);
export const QUALITY_LADDER = Object.freeze([DEFAULT_QUALITY, ...CASCADE_QUALITIES]);
export const WEBP_EFFORT = 6;
export const DEFAULT_CONCURRENCY = 4;

const CARD_ID_PATTERN = /^[a-z0-9_]+$/;

function compareAscii(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function hasValidWebpHeader(buf) {
  return (
    Buffer.isBuffer(buf) &&
    buf.length >= 12 &&
    buf[0] === 0x52 && // R
    buf[1] === 0x49 && // I
    buf[2] === 0x46 && // F
    buf[3] === 0x46 && // F
    buf[8] === 0x57 && // W
    buf[9] === 0x45 && // E
    buf[10] === 0x42 && // B
    buf[11] === 0x50 // P
  );
}

export async function loadCardIds(cardDataDir = DEFAULT_CARD_DATA_DIR) {
  const seen = new Set();
  const ids = [];

  for (const filename of PILLAR_FILES) {
    const filePath = path.join(cardDataDir, filename);
    const raw = await fs.readFile(filePath, 'utf8');
    const entries = JSON.parse(raw);
    if (!Array.isArray(entries)) {
      throw new Error(`Expected array in ${filePath}`);
    }
    for (const entry of entries) {
      const id = entry?.id;
      if (typeof id !== 'string' || !CARD_ID_PATTERN.test(id)) {
        throw new Error(`Invalid card id ${JSON.stringify(id)} in ${filePath}`);
      }
      if (seen.has(id)) {
        throw new Error(`Duplicate card id "${id}" in ${filePath}`);
      }
      seen.add(id);
      ids.push(id);
    }
  }

  ids.sort(compareAscii);
  return ids;
}

export async function runWithConcurrency(items, concurrency, worker) {
  const limit = Math.max(1, Math.floor(concurrency));
  const results = new Array(items.length);
  let nextIndex = 0;

  async function runWorker() {
    while (true) {
      const index = nextIndex;
      nextIndex += 1;
      if (index >= items.length) {
        return;
      }
      results[index] = await worker(items[index], index);
    }
  }

  const workerCount = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  return results;
}

export function computeByteStats(byteValues) {
  if (byteValues.length === 0) {
    return { totalBytes: 0, minBytes: 0, medianBytes: 0, maxBytes: 0 };
  }
  const sorted = [...byteValues].sort((a, b) => a - b);
  const totalBytes = sorted.reduce((sum, n) => sum + n, 0);
  const mid = Math.floor(sorted.length / 2);
  const medianBytes =
    sorted.length % 2 === 1
      ? sorted[mid]
      : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  return {
    totalBytes,
    minBytes: sorted[0],
    medianBytes,
    maxBytes: sorted[sorted.length - 1],
  };
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatMb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function encodeCardWebp(srcPath, id) {
  const srcBuffer = await fs.readFile(srcPath);
  let lastBytes = 0;

  for (let i = 0; i < QUALITY_LADDER.length; i += 1) {
    const quality = QUALITY_LADDER[i];
    const output = await sharp(srcBuffer)
      .resize(TARGET_WIDTH, TARGET_HEIGHT, {
        fit: 'fill',
        kernel: 'lanczos3',
      })
      .webp({
        quality,
        effort: WEBP_EFFORT,
        smartSubsample: true,
      })
      .toBuffer();

    lastBytes = output.length;
    if (output.length <= MAX_BYTES) {
      if (output.length < MIN_BYTES) {
        throw new Error(
          `Card "${id}" encoded to ${output.length} bytes (< ${MIN_BYTES} minimum) at quality ${quality}`,
        );
      }
      if (!hasValidWebpHeader(output)) {
        throw new Error(`Card "${id}" produced invalid RIFF/WEBP header`);
      }
      return {
        buffer: output,
        bytes: output.length,
        quality,
        cascaded: i > 0,
      };
    }
  }

  throw new Error(
    `Card "${id}" exceeds ${MAX_BYTES} bytes (${lastBytes} bytes) even at lowest quality ${QUALITY_LADDER[QUALITY_LADDER.length - 1]}`,
  );
}

export async function packCards({
  cardDataDir = DEFAULT_CARD_DATA_DIR,
  srcDir = DEFAULT_SRC_DIR,
  outDir = DEFAULT_OUT_DIR,
  concurrency = DEFAULT_CONCURRENCY,
} = {}) {
  const ids = await loadCardIds(cardDataDir);
  if (ids.length !== EXPECTED_COUNT) {
    throw new Error(`Expected ${EXPECTED_COUNT} card IDs, found ${ids.length}`);
  }

  await fs.mkdir(outDir, { recursive: true });

  const encoded = await runWithConcurrency(ids, concurrency, async (id) => {
    const srcPath = path.join(srcDir, `${id}.png`);
    const outPath = path.join(outDir, `${id}.webp`);
    const result = await encodeCardWebp(srcPath, id);
    await fs.writeFile(outPath, result.buffer);
    return {
      id,
      bytes: result.bytes,
      quality: result.quality,
      cascaded: result.cascaded,
    };
  });

  encoded.sort((a, b) => compareAscii(a.id, b.id));

  const files = {};
  for (const item of encoded) {
    files[item.id] = {
      path: `assets/cards/${item.id}.webp`,
      bytes: item.bytes,
    };
  }

  const manifest = {
    version: MANIFEST_VERSION,
    format: OUTPUT_FORMAT,
    width: TARGET_WIDTH,
    height: TARGET_HEIGHT,
    count: ids.length,
    files,
  };

  const manifestPath = path.join(outDir, 'manifest.json');
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  const stats = computeByteStats(encoded.map((item) => item.bytes));
  const cascaded = encoded.filter((item) => item.cascaded);

  return {
    count: ids.length,
    manifest,
    manifestPath,
    stats,
    cascaded,
  };
}

export async function checkCards({
  cardDataDir = DEFAULT_CARD_DATA_DIR,
  outDir = DEFAULT_OUT_DIR,
  concurrency = DEFAULT_CONCURRENCY,
} = {}) {
  const errors = [];
  const ids = await loadCardIds(cardDataDir);
  const expectedSet = new Set(ids);

  if (ids.length !== EXPECTED_COUNT) {
    errors.push(`Expected ${EXPECTED_COUNT} card IDs from sim/card/*.json, found ${ids.length}`);
  }

  const manifestPath = path.join(outDir, 'manifest.json');
  let manifest = null;
  try {
    manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  } catch (err) {
    errors.push(`Failed to read/parse ${manifestPath}: ${err.message}`);
  }

  if (manifest !== null) {
    if (manifest.version !== MANIFEST_VERSION) {
      errors.push(`manifest.version expected ${MANIFEST_VERSION}, got ${JSON.stringify(manifest.version)}`);
    }
    if (manifest.format !== OUTPUT_FORMAT) {
      errors.push(`manifest.format expected "${OUTPUT_FORMAT}", got ${JSON.stringify(manifest.format)}`);
    }
    if (manifest.width !== TARGET_WIDTH) {
      errors.push(`manifest.width expected ${TARGET_WIDTH}, got ${JSON.stringify(manifest.width)}`);
    }
    if (manifest.height !== TARGET_HEIGHT) {
      errors.push(`manifest.height expected ${TARGET_HEIGHT}, got ${JSON.stringify(manifest.height)}`);
    }
    if (manifest.count !== ids.length) {
      errors.push(`manifest.count expected ${ids.length}, got ${JSON.stringify(manifest.count)}`);
    }
    if (!manifest.files || typeof manifest.files !== 'object' || Array.isArray(manifest.files)) {
      errors.push('manifest.files must be an object');
    } else {
      const manifestKeys = Object.keys(manifest.files);
      const sortedManifestKeys = [...manifestKeys].sort(compareAscii);
      for (let i = 0; i < manifestKeys.length; i += 1) {
        if (manifestKeys[i] !== sortedManifestKeys[i]) {
          errors.push('manifest.files keys are not sorted lexicographically');
          break;
        }
      }
      const manifestKeySet = new Set(manifestKeys);
      for (const id of ids) {
        if (!manifestKeySet.has(id)) {
          errors.push(`manifest.files missing card "${id}"`);
        }
      }
      for (const key of manifestKeys) {
        if (!expectedSet.has(key)) {
          errors.push(`manifest.files contains stray card "${key}"`);
        }
      }
    }
  }

  let dirEntries = [];
  try {
    dirEntries = await fs.readdir(outDir, { withFileTypes: true });
  } catch (err) {
    errors.push(`Failed to list ${outDir}: ${err.message}`);
  }

  const diskWebpIds = dirEntries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.webp'))
    .map((entry) => entry.name.slice(0, -'.webp'.length))
    .sort(compareAscii);

  for (const id of diskWebpIds) {
    if (!expectedSet.has(id)) {
      errors.push(`Stray WebP file: ${id}.webp`);
    }
  }

  const byteValues = [];
  const perCardErrors = await runWithConcurrency(ids, concurrency, async (id) => {
    const cardErrors = [];
    const filePath = path.join(outDir, `${id}.webp`);
    let buf;
    try {
      buf = await fs.readFile(filePath);
    } catch (err) {
      cardErrors.push(`Missing WebP file ${id}.webp: ${err.message}`);
      return { id, bytes: null, errors: cardErrors };
    }

    const bytes = buf.length;
    if (!hasValidWebpHeader(buf)) {
      cardErrors.push(`${id}.webp has invalid RIFF....WEBP magic header`);
    }
    if (bytes < MIN_BYTES || bytes > MAX_BYTES) {
      cardErrors.push(
        `${id}.webp size ${bytes} bytes is outside [${MIN_BYTES}, ${MAX_BYTES}]`,
      );
    }

    try {
      const meta = await sharp(buf).metadata();
      if (meta.format !== OUTPUT_FORMAT) {
        cardErrors.push(`${id}.webp sharp format expected "${OUTPUT_FORMAT}", got ${JSON.stringify(meta.format)}`);
      }
      if (meta.width !== TARGET_WIDTH || meta.height !== TARGET_HEIGHT) {
        cardErrors.push(
          `${id}.webp dimensions expected ${TARGET_WIDTH}x${TARGET_HEIGHT}, got ${meta.width}x${meta.height}`,
        );
      }
    } catch (err) {
      cardErrors.push(`${id}.webp failed sharp metadata check: ${err.message}`);
    }

    const manifestEntry = manifest?.files?.[id];
    if (manifestEntry) {
      const expectedRelPath = `assets/cards/${id}.webp`;
      if (manifestEntry.path !== expectedRelPath) {
        cardErrors.push(
          `manifest.files["${id}"].path expected "${expectedRelPath}", got ${JSON.stringify(manifestEntry.path)}`,
        );
      }
      if (manifestEntry.bytes !== bytes) {
        cardErrors.push(
          `manifest.files["${id}"].bytes (${manifestEntry.bytes}) !== disk size (${bytes})`,
        );
      }
    }

    return { id, bytes, errors: cardErrors };
  });

  for (const item of perCardErrors) {
    if (item.bytes !== null) {
      byteValues.push(item.bytes);
    }
    errors.push(...item.errors);
  }

  return {
    ok: errors.length === 0,
    count: ids.length,
    checkedFiles: byteValues.length,
    stats: computeByteStats(byteValues),
    errors,
  };
}

function parseArgs(argv) {
  let check = false;
  let concurrency = DEFAULT_CONCURRENCY;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--check') {
      check = true;
    } else if (arg === '--concurrency') {
      const value = Number(argv[i + 1]);
      if (!Number.isInteger(value) || value < 1 || value > 32) {
        throw new Error(`Invalid --concurrency value: ${argv[i + 1]}`);
      }
      concurrency = value;
      i += 1;
    } else if (arg.startsWith('--concurrency=')) {
      const raw = arg.slice('--concurrency='.length);
      const value = Number(raw);
      if (!Number.isInteger(value) || value < 1 || value > 32) {
        throw new Error(`Invalid --concurrency value: ${raw}`);
      }
      concurrency = value;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { check, concurrency };
}

async function main() {
  const { check, concurrency } = parseArgs(process.argv.slice(2));

  if (check) {
    const report = await checkCards({ concurrency });
    if (!report.ok) {
      console.error(`[pack_cards] CHECK FAILED (${report.errors.length} issue(s)):`);
      for (const message of report.errors) {
        console.error(`  - ${message}`);
      }
      process.exitCode = 1;
      return;
    }
    const { stats } = report;
    console.log(
      `[pack_cards] CHECK OK: ${report.checkedFiles}/${report.count} WebP (${TARGET_WIDTH}x${TARGET_HEIGHT}), total=${formatMb(stats.totalBytes)} (${stats.totalBytes} B), min=${formatKb(stats.minBytes)}, median=${formatKb(stats.medianBytes)}, max=${formatKb(stats.maxBytes)}`,
    );
    return;
  }

  const startedAt = Date.now();
  const report = await packCards({ concurrency });
  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(2);
  const { stats, cascaded } = report;

  console.log(
    `[pack_cards] PACK OK: ${report.count} WebP (${TARGET_WIDTH}x${TARGET_HEIGHT}) in ${elapsedSec}s, total=${formatMb(stats.totalBytes)} (${stats.totalBytes} B), min=${formatKb(stats.minBytes)}, median=${formatKb(stats.medianBytes)}, max=${formatKb(stats.maxBytes)}, cascaded=${cascaded.length}`,
  );
  if (cascaded.length > 0) {
    for (const item of cascaded) {
      console.log(`  cascade: ${item.id} -> q=${item.quality} (${formatKb(item.bytes)})`);
    }
  }
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  main().catch((err) => {
    console.error(`[pack_cards] ERROR: ${err.message}`);
    process.exitCode = 1;
  });
}
