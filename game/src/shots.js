// shots.js — deterministic screenshot scenes for the entry's four captures.
// Each scene arranges a real game state (found markers, timer, hints,
// magnifier, settlement) and freezes the clock so the render is identical on
// every load with ?shot=<name>&seed=1.

import { differencesForLevel } from './differences.js';
import { completeLevel, startLevel } from './world.js';

function preFind(world, diffIndexes, settleAge = 2) {
  const diffs = differencesForLevel(world.levelIndex);
  for (const i of diffIndexes) {
    const diff = diffs[i];
    world.foundOrder.push(diff.id);
    world.foundAt[diff.id] = world.animT - settleAge;
  }
}

function arrangeCover(world) {
  // Night Market mid-hunt: 3 found (mirrored, numbered), 5 still hiding,
  // a yellow timer bar, full hearts, the latest find still sparkling.
  startLevel(world, 0, false);
  preFind(world, [0, 2]);
  const latest = differencesForLevel(0)[4];
  world.foundOrder.push(latest.id);
  world.foundAt[latest.id] = world.animT - 0.55;
  world.floaters.push({ panel: 1, x: latest.x, y: latest.y - latest.r - 16, text: '+125', t: 0.18 });
  world.floaters.push({ panel: 1, x: latest.x, y: latest.y - latest.r - 46, text: 'COMBO x2', t: 0.18, combo: true });
  world.score = 325;
  world.combo = 2;
  world.comboT = 3;
  world.bestCombo = 2;
  world.timeLeft = Math.round(world.timeLimit * 0.58);
  world.mistakes = 0;
}

function arrangeMagnify(world) {
  // Harbor Dawn under pressure: red timer, two misses on the clock, a wrong
  // X still fading, the magnifier open over the sail and a hint ring glowing.
  startLevel(world, 1, false);
  preFind(world, [3, 6]);
  world.score = 150;
  world.mistakes = 2;
  world.timeLeft = Math.round(world.timeLimit * 0.17);
  world.wrongMarks.push({ panel: 1, x: 306, y: 208, t: 0.3 });
  world.hintsLeft = 2;
  world.hintId = differencesForLevel(1)[5].id; // the fish net, ringed as a region
  world.hintT = 2.4;
  world.magnify.on = true;
  world.magnify.panel = 0;
  world.magnify.x = 214; // near the sail, not centred on the answer
  world.magnify.y = 236;
}

function arrangeLevels(world) {
  // Level select: rising difference counts and difficulty chips, stars on the
  // cleared cards, padlocks on the rest, the next scene highlighted.
  world.phase = 'levels';
  world.progress = {
    stars: [3, 2, 0, 0, 0, 0, 0, 0, 0, 0],
    unlocked: 3,
  };
  world.levelFocus = 2;
}

function arrangeWin(world) {
  // Festival Square cleared: all 12 markers lit, three stars, full breakdown.
  startLevel(world, 4, false);
  preFind(world, differencesForLevel(4).map((_, i) => i), 3);
  world.mistakes = 1;
  world.bestCombo = 4;
  world.score = 1425;
  world.timeLeft = 54;
  completeLevel(world);
  world.sfx = [];
}

const SCENES = {
  cover: arrangeCover,
  magnify: arrangeMagnify,
  levels: arrangeLevels,
  win: arrangeWin,
};

export function applyShot(world, name) {
  const arrange = SCENES[name];
  if (!arrange) return false;
  world.frozen = true;
  world.animT = 10;
  arrange(world);
  world.frozen = true;
  return true;
}
