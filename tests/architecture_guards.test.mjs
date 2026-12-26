import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function collectStaticSpecifiers(source) {
  const specs = [];
  const re = /\b(?:import|export)\s+(?:[^'"`;]*?\s+from\s+)?['"]([^'"]+)['"]/gs;
  for (const m of source.matchAll(re)) {
    specs.push(m[1]);
  }
  return specs;
}

function collectAllSpecifiers(source) {
  const specs = collectStaticSpecifiers(source);
  const dynRe = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const m of source.matchAll(dynRe)) {
    specs.push(m[1]);
  }
  return specs;
}

function walkJsFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkJsFiles(full));
    else if (entry.name.endsWith('.js') || entry.name.endsWith('.mjs')) out.push(full);
  }
  return out;
}

function isInside(target, dir) {
  const rel = path.relative(dir, target);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

describe('architecture guards (S6)', () => {
  it('S6 #3: scripts/validate_events.mjs static import closure does not include sharp', () => {
    const entry = path.join(ROOT_DIR, 'scripts/validate_events.mjs');
    const visited = new Set();
    const hits = [];

    function walk(filePath, chain) {
      if (visited.has(filePath)) return;
      visited.add(filePath);
      const src = fs.readFileSync(filePath, 'utf8');
      for (const spec of collectStaticSpecifiers(src)) {
        if (spec === 'sharp') {
          hits.push([...chain, path.relative(ROOT_DIR, filePath), 'sharp'].join(' -> '));
          continue;
        }
        if (!spec.startsWith('.')) continue;
        const resolved = path.resolve(path.dirname(filePath), spec);
        if (fs.existsSync(resolved) && resolved.startsWith(ROOT_DIR)) {
          walk(resolved, [...chain, path.relative(ROOT_DIR, filePath)]);
        }
      }
    }

    walk(entry, []);
    assert.deepEqual(hits, [], `Unexpected sharp transitive imports:\n${hits.join('\n')}`);
  });

  it('S6 #5: js/data/endings.js contains no match predicate references', () => {
    const src = fs.readFileSync(path.join(ROOT_DIR, 'js/data/endings.js'), 'utf8');
    assert.equal(/\bmatch\b/.test(src), false, 'js/data/endings.js must not contain "match"');
  });

  it('S6 #1: js/data and js/engine respect strict downward dependency layers', () => {
    const sampleMulti = "import {\n  foo,\n  bar,\n} from '../../engine/sim.js';";
    const sampleExport = "export { baz } from './other.js';";
    const sampleDyn = "const m = await import('../i18n/index.js');";
    assert.deepEqual(collectAllSpecifiers(sampleMulti), ['../../engine/sim.js']);
    assert.deepEqual(collectAllSpecifiers(sampleExport), ['./other.js']);
    assert.deepEqual(collectAllSpecifiers(sampleDyn), ['../i18n/index.js']);
    assert.equal(
      isInside(
        path.resolve(path.join(ROOT_DIR, 'js/data/events'), '../../engine/sim.js'),
        path.join(ROOT_DIR, 'js/engine'),
      ),
      true,
    );

    const engineDir = path.join(ROOT_DIR, 'js/engine');
    const dataDir = path.join(ROOT_DIR, 'js/data');
    const sharedForbidden = [
      path.join(ROOT_DIR, 'js/ui'),
      path.join(ROOT_DIR, 'js/i18n'),
      path.join(ROOT_DIR, 'js/main.js'),
      path.join(ROOT_DIR, 'scripts'),
    ];
    const violations = [];
    for (const [layerName, dir, forbidden] of [
      ['data', dataDir, [engineDir, ...sharedForbidden]],
      ['engine', engineDir, sharedForbidden],
    ]) {
      for (const file of walkJsFiles(dir)) {
        const src = fs.readFileSync(file, 'utf8');
        for (const spec of collectAllSpecifiers(src)) {
          if (!spec.startsWith('.')) continue;
          const resolved = path.resolve(path.dirname(file), spec);
          if (forbidden.some((f) => isInside(resolved, f))) {
            violations.push(`${layerName}: ${path.relative(ROOT_DIR, file)} -> ${spec}`);
          }
        }
      }
    }
    assert.deepEqual(violations, [], `Layer violations:\n${violations.join('\n')}`);
  });

  it('S6 #2: geoState only appears in allowed engine and test files', () => {
    const allowed = new Set([
      'js/engine/world_sim.js',
      'js/engine/geopolitics.js',
      'js/engine/sim.js',
      'js/engine/victory.js',
      'tests/geopolitics.test.mjs',
      'tests/victory.test.mjs',
      'tests/architecture_guards.test.mjs',
    ]);
    const hits = [];
    for (const root of ['js', 'scripts', 'tests']) {
      for (const file of walkJsFiles(path.join(ROOT_DIR, root))) {
        const rel = path.relative(ROOT_DIR, file).split(path.sep).join('/');
        if (allowed.has(rel)) continue;
        const src = fs.readFileSync(file, 'utf8');
        if (/\bgeoState\b/.test(src)) {
          hits.push(rel);
        }
      }
    }
    assert.deepEqual(hits, [], `Unexpected geoState references:\n${hits.join('\n')}`);
  });

  it('S6 #6: singularityStarArk in js/ and scripts/ only appears in allowed engine files', () => {
    const allowed = new Set([
      'js/engine/geopolitics.js',
      'js/engine/world_sim.js',
      'js/engine/victory.js',
      'js/engine/sim.js',
    ]);
    const hits = [];
    for (const root of ['js', 'scripts']) {
      for (const file of walkJsFiles(path.join(ROOT_DIR, root))) {
        const rel = path.relative(ROOT_DIR, file).split(path.sep).join('/');
        if (allowed.has(rel)) continue;
        const src = fs.readFileSync(file, 'utf8');
        if (/\bsingularityStarArk\b/.test(src)) {
          hits.push(rel);
        }
      }
    }
    assert.deepEqual(hits, [], `Unexpected singularityStarArk references:\n${hits.join('\n')}`);
  });

  it('S6 #4: js/ui/hud_fx.js contains zero bare setTimeout/clearTimeout calls', () => {
    const src = fs.readFileSync(path.join(ROOT_DIR, 'js/ui/hud_fx.js'), 'utf8');
    const hits = src.match(/(?<![\w.$])(?:setTimeout|clearTimeout)\(/g) || [];
    assert.equal(hits.length, 0, `Expected 0 bare timer calls in js/ui/hud_fx.js, found ${hits.length}`);
  });
});
