import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng, randomSeed } from '../js/rng.js';

describe('rng', () => {
  it('produces identical 20-step sequences for the same seed', () => {
    const rngA = makeRng(20260101);
    const rngB = makeRng(20260101);
    const seqA = Array.from({ length: 20 }, () => rngA.next());
    const seqB = Array.from({ length: 20 }, () => rngB.next());
    assert.deepEqual(seqA, seqB);
    for (const v of seqA) {
      assert.equal(typeof v, 'number');
      assert.ok(v >= 0 && v < 1, `expected [0, 1), got ${v}`);
    }
  });

  it('produces different sequences for different seeds', () => {
    const rngA = makeRng(1);
    const rngB = makeRng(2);
    const seqA = Array.from({ length: 10 }, () => rngA.next());
    const seqB = Array.from({ length: 10 }, () => rngB.next());
    assert.notDeepEqual(seqA, seqB);
  });

  it('int(3, 7) strictly stays within [3, 7)', () => {
    const rng = makeRng(42);
    for (let i = 0; i < 200; i++) {
      const val = rng.int(3, 7);
      assert.ok(Number.isInteger(val), `expected integer, got ${val}`);
      assert.ok(val >= 3 && val < 7, `expected [3, 7), got ${val}`);
    }
  });

  it('float(min, max) stays within [min, max)', () => {
    const rng = makeRng(99);
    for (let i = 0; i < 200; i++) {
      const val = rng.float(-2.5, 5.5);
      assert.ok(val >= -2.5 && val < 5.5, `expected [-2.5, 5.5), got ${val}`);
    }
  });

  it('chance(p) respects probability bounds', () => {
    const rng = makeRng(7);
    for (let i = 0; i < 50; i++) {
      assert.equal(rng.chance(0), false);
      assert.equal(rng.chance(1), true);
    }
  });

  it('weighted([0, 10, 0]) always returns 1', () => {
    const rng = makeRng(12345);
    for (let i = 0; i < 50; i++) {
      assert.equal(rng.weighted([0, 10, 0]), 1);
    }
  });

  it('weighted([0, 0]) safely falls back to 0 without returning NaN', () => {
    const rng = makeRng(12345);
    const idx = rng.weighted([0, 0]);
    assert.equal(idx, 0);
    assert.equal(Number.isNaN(idx), false);
    assert.equal(rng.weighted([]), 0);
  });

  it('pick(arr) selects elements from the array and handles empty arrays', () => {
    const rng = makeRng(88);
    const items = ['alpha', 'beta', 'gamma'];
    for (let i = 0; i < 50; i++) {
      assert.ok(items.includes(rng.pick(items)));
    }
    assert.equal(rng.pick([]), undefined);
  });

  it('randomSeed() returns an unsigned 32-bit integer', () => {
    for (let i = 0; i < 20; i++) {
      const s = randomSeed();
      assert.ok(Number.isInteger(s) && s >= 0 && s <= 0xFFFFFFFF);
    }
  });
});
