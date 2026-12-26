/**
 * Create a deterministic PRNG instance backed by mulberry32.
 * @param {number} [seed=1] - Integer seed value.
 * @returns {{ next(): number, int(min: number, max: number): number, float(min: number, max: number): number, chance(p: number): boolean, weighted(weights: number[]): number, pick<T>(arr: T[]): T | undefined }}
 */
export function makeRng(seed = 1) {
  let state = seed >>> 0;

  const next = () => {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min, max) => {
    if (max <= min) return min;
    return min + Math.floor(next() * (max - min));
  };

  const float = (min, max) => min + next() * (max - min);

  const chance = (p) => next() < p;

  const weighted = (weights) => {
    if (!Array.isArray(weights) || weights.length === 0) return 0;
    let total = 0;
    let lastPositive = -1;
    for (let i = 0; i < weights.length; i++) {
      const w = Number(weights[i]);
      if (w > 0 && Number.isFinite(w)) {
        total += w;
        lastPositive = i;
      }
    }
    if (total <= 0) return 0;

    let r = next() * total;
    for (let i = 0; i < weights.length; i++) {
      const w = Number(weights[i]);
      if (!(w > 0 && Number.isFinite(w))) continue;
      r -= w;
      if (r < 0) return i;
    }
    return lastPositive >= 0 ? lastPositive : 0;
  };

  const pick = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) return undefined;
    return arr[int(0, arr.length)];
  };

  const getState = () => state >>> 0;

  const setState = (nextState) => {
    state = Number(nextState) >>> 0;
  };

  return { next, int, float, chance, weighted, pick, getState, setState };
}

/**
 * Generate a non-deterministic unsigned 32-bit integer seed.
 * @returns {number}
 */
export function randomSeed() {
  return (Date.now() ^ (Math.random() * 0xFFFFFFFF)) >>> 0;
}
