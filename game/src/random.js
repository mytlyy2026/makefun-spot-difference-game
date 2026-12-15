// random.js — a tiny seeded RNG so decorative details (stars, confetti, sparkle
// placement) are identical on every load with the same seed. Screenshot scenes
// rely on this determinism; gameplay itself never depends on chance.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  // Mulberry32: small, fast, good enough for decoration.
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngRange(rng, min, max) {
  return min + rng() * (max - min);
}

export function rngInt(rng, min, maxInclusive) {
  return min + Math.floor(rng() * (maxInclusive - min + 1));
}

export function rngPick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

export function rngShuffle(rng, items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
