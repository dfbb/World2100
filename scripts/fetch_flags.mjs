import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WHITELIST_PATH = path.join(ROOT_DIR, 'js', 'data', 'un_members_193.json');
const SRC_FLAGS_DIR = path.join(ROOT_DIR, 'node_modules', 'flag-icons', 'flags', '4x3');
const DEST_FLAGS_DIR = path.join(ROOT_DIR, 'assets', 'flags');

function main() {
  if (!fs.existsSync(SRC_FLAGS_DIR)) {
    console.error(`flag-icons source directory missing: ${SRC_FLAGS_DIR}. Run npm install first.`);
    process.exit(1);
  }

  const members = JSON.parse(fs.readFileSync(WHITELIST_PATH, 'utf8'));
  if (!Array.isArray(members) || members.length !== 193) {
    console.error(`Expected 193 UN members in ${WHITELIST_PATH}, got ${members?.length}`);
    process.exit(1);
  }

  fs.mkdirSync(DEST_FLAGS_DIR, { recursive: true });

  const expectedFiles = new Set(members.map((m) => `${m.iso2.toLowerCase()}.svg`));
  if (expectedFiles.size !== 193) {
    console.error(`Duplicate iso2 detected in ${WHITELIST_PATH}`);
    process.exit(1);
  }

  for (const existing of fs.readdirSync(DEST_FLAGS_DIR)) {
    if (existing.endsWith('.svg') && !expectedFiles.has(existing)) {
      fs.unlinkSync(path.join(DEST_FLAGS_DIR, existing));
    }
  }

  let copied = 0;
  for (const m of members) {
    const filename = `${m.iso2.toLowerCase()}.svg`;
    const src = path.join(SRC_FLAGS_DIR, filename);
    const dst = path.join(DEST_FLAGS_DIR, filename);
    if (!fs.existsSync(src)) {
      console.error(`Missing flag SVG in flag-icons for ${m.iso3} (${filename})`);
      process.exit(1);
    }
    const svg = fs.readFileSync(src, 'utf8');
    if (!svg.includes('<svg')) {
      console.error(`Invalid SVG file for ${m.iso3} (${src})`);
      process.exit(1);
    }
    fs.writeFileSync(dst, svg, 'utf8');
    copied++;
  }

  const finalFiles = fs.readdirSync(DEST_FLAGS_DIR).filter((f) => f.endsWith('.svg'));
  if (finalFiles.length !== 193) {
    console.error(`Expected 193 flags in ${DEST_FLAGS_DIR}, found ${finalFiles.length}`);
    process.exit(1);
  }

  console.log(`Localized ${copied}/193 UN member SVG flags to assets/flags/`);
}

main();
