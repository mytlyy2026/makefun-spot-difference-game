// differences.js — the hidden differences of every level, in panel-local
// coordinates (600 x 532). scenes.js reads these ids to draw the altered
// right-hand picture; world.js uses x/y/radius to judge clicks. Each entry
// names its kind so the mix of tricks is visible in the source outline:
// colour, vanished, extra, moved, count, pattern, wording and size.

export const DIFFERENCES = [
  // Level 1 — Night Market: 8 large, friendly differences.
  [
    { id: 'lantern-colour', kind: 'colour', x: 118, y: 96, r: 38, label: 'The big lantern changed colour' },
    { id: 'sign-wording', kind: 'wording', x: 302, y: 152, r: 36, label: 'The soup sign now reads SOAP' },
    { id: 'cat-vanished', kind: 'vanished', x: 478, y: 414, r: 34, label: 'The cat on the crate is gone' },
    { id: 'extra-bulb', kind: 'extra', x: 480, y: 62, r: 28, label: 'An extra bulb lit up' },
    { id: 'dumpling-count', kind: 'count', x: 196, y: 362, r: 40, label: 'Two dumplings are missing' },
    { id: 'stool-moved', kind: 'moved', x: 396, y: 452, r: 36, label: 'The stool slid sideways' },
    { id: 'awning-pattern', kind: 'pattern', x: 148, y: 212, r: 44, label: 'The awning stripes changed' },
    { id: 'lantern-size', kind: 'size', x: 538, y: 186, r: 38, label: 'The side lantern shrank' },
  ],
  // Level 2 — Harbor Dawn: 8 differences, a little quieter.
  [
    { id: 'sail-colour', kind: 'colour', x: 182, y: 258, r: 40, label: 'The sail turned orange' },
    { id: 'gull-vanished', kind: 'vanished', x: 422, y: 88, r: 30, label: 'A seagull flew away' },
    { id: 'extra-buoy', kind: 'extra', x: 522, y: 432, r: 30, label: 'A new buoy appeared' },
    { id: 'lighthouse-pattern', kind: 'pattern', x: 82, y: 186, r: 38, label: 'The lighthouse stripes changed' },
    { id: 'crates-moved', kind: 'moved', x: 304, y: 442, r: 38, label: 'The crate stack moved' },
    { id: 'fish-count', kind: 'count', x: 462, y: 330, r: 38, label: 'The net holds more fish' },
    { id: 'pier-wording', kind: 'wording', x: 345, y: 138, r: 34, label: 'The pier number changed' },
    { id: 'sun-size', kind: 'size', x: 522, y: 82, r: 36, label: 'The sun grew' },
  ],
  // Level 3 — Greenhouse: 9 differences among the leaves.
  [
    { id: 'flower-colour', kind: 'colour', x: 142, y: 302, r: 34, label: 'The blossom changed colour' },
    { id: 'butterfly-vanished', kind: 'vanished', x: 432, y: 148, r: 30, label: 'The butterfly is gone' },
    { id: 'extra-can', kind: 'extra', x: 502, y: 452, r: 30, label: 'A watering can appeared' },
    { id: 'pot-pattern', kind: 'pattern', x: 242, y: 422, r: 36, label: 'The pot pattern changed' },
    { id: 'plant-moved', kind: 'moved', x: 354, y: 382, r: 36, label: 'The potted fern moved' },
    { id: 'apple-count', kind: 'count', x: 112, y: 182, r: 38, label: 'Two apples are missing' },
    { id: 'fern-wording', kind: 'wording', x: 302, y: 108, r: 34, label: 'The fern sign changed' },
    { id: 'leaf-size', kind: 'size', x: 482, y: 262, r: 34, label: 'A leaf grew larger' },
    { id: 'hose-colour', kind: 'colour', x: 182, y: 472, r: 32, label: 'The hose changed colour' },
  ],
  // Level 4 — Station Platform: 10 differences, small and sly.
  [
    { id: 'clock-moved', kind: 'moved', x: 302, y: 112, r: 32, label: 'The clock hands moved' },
    { id: 'case-vanished', kind: 'vanished', x: 152, y: 432, r: 34, label: 'The suitcase is gone' },
    { id: 'extra-pigeon', kind: 'extra', x: 502, y: 472, r: 28, label: 'A pigeon joined the platform' },
    { id: 'train-pattern', kind: 'pattern', x: 302, y: 302, r: 78, label: 'The train stripe changed' },
    { id: 'bench-sign-moved', kind: 'moved', x: 432, y: 202, r: 32, label: 'The bench sign moved' },
    { id: 'window-count', kind: 'count', x: 182, y: 252, r: 36, label: 'A lit window went dark' },
    { id: 'platform-wording', kind: 'wording', x: 338, y: 56, r: 40, label: 'The platform number changed' },
    { id: 'lamp-colour', kind: 'colour', x: 82, y: 152, r: 32, label: 'The lamp glow changed colour' },
    { id: 'poster-pattern', kind: 'pattern', x: 522, y: 302, r: 34, label: 'The poster pattern changed' },
    { id: 'bag-colour', kind: 'colour', x: 224, y: 466, r: 28, label: 'The shopping bag changed colour' },
  ],
  // Level 5 — Festival Square: 12 differences, the expert hunt.
  [
    { id: 'flag-colour', kind: 'colour', x: 152, y: 82, r: 32, label: 'A bunting flag changed colour' },
    { id: 'balloon-vanished', kind: 'vanished', x: 482, y: 122, r: 32, label: 'A balloon drifted away' },
    { id: 'extra-drum', kind: 'extra', x: 122, y: 452, r: 32, label: 'An extra drum appeared' },
    { id: 'cabin-colour', kind: 'colour', x: 407, y: 307, r: 32, label: 'A wheel cabin changed colour' },
    { id: 'kite-moved', kind: 'moved', x: 252, y: 142, r: 32, label: 'The kite moved' },
    { id: 'lantern-count', kind: 'count', x: 542, y: 358, r: 30, label: 'The lantern pole gained a light' },
    { id: 'fair-wording', kind: 'wording', x: 302, y: 92, r: 32, label: 'The fair sign changed' },
    { id: 'saddle-pattern', kind: 'pattern', x: 202, y: 362, r: 36, label: 'The carousel saddle changed' },
    { id: 'star-size', kind: 'size', x: 352, y: 62, r: 30, label: 'The star ornament shrank' },
    { id: 'fountain-colour', kind: 'colour', x: 302, y: 472, r: 34, label: 'The fountain water changed colour' },
    { id: 'canopy-colour', kind: 'colour', x: 202, y: 262, r: 60, label: 'The carousel canopy changed colour' },
    { id: 'moon-vanished', kind: 'vanished', x: 70, y: 52, r: 24, label: 'The little moon is gone' },
  ],
];

export function differencesForLevel(levelIndex) {
  return DIFFERENCES[levelIndex] ?? [];
}

export function findDifferenceAt(levelIndex, x, y, radiusScale = 1) {
  const list = differencesForLevel(levelIndex);
  let best = null;
  let bestDist = Infinity;
  for (const diff of list) {
    const dist = Math.hypot(x - diff.x, y - diff.y);
    // Forgiving hit area: the clickable radius is wider than the artwork.
    if (dist <= (diff.r + 8) * radiusScale && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}
