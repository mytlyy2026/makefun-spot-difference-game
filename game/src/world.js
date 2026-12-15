// world.js — the game state machine for Twin Lanterns: phases (title, levels,
// play, pause, win, lose), the countdown, hearts, combo scoring, hints and
// the win/lose settlement. Rendering reads this state; input mutates it only
// through the functions exported here.

import { HARD_MODE, LEVELS, RULES, SCORE } from './config.js';
import { differencesForLevel, findDifferenceAt } from './differences.js';
import { paintPanelCanvas } from './scenes.js';

const SAVE_KEY = 'twin-lanterns-progress-v1';

export function createWorld(seed = 1) {
  const world = {
    seed,
    phase: 'title',
    levelIndex: 0,
    hard: false,
    animT: 0,
    frozen: false,
    muted: false,
    panels: [null, null],
    thumbs: [],
    foundOrder: [],
    foundAt: {},
    mistakes: 0,
    score: 0,
    combo: 0,
    comboT: 0,
    bestCombo: 0,
    timeLeft: 0,
    timeLimit: 0,
    hintsLeft: RULES.hintsPerLevel,
    hintId: null,
    hintT: 0,
    hintCursor: 0,
    wrongMarks: [],
    floaters: [],
    cursor: { panel: 0, x: 300, y: 266, visible: false },
    mouse: { x: 640, y: 360, panel: -1, px: 300, py: 266 },
    magnify: { on: false, held: false, panel: 0, x: 300, y: 266 },
    buttons: [],
    levelFocus: 0,
    pendingWinT: -1,
    loseReason: '',
    result: null,
    sfx: [],
    announce: '',
    progress: loadProgress(),
  };
  world.thumbs = LEVELS.map((_, i) => paintPanelCanvas(i, false));
  return world;
}

function loadProgress() {
  const fresh = { stars: new Array(LEVELS.length * 2).fill(0), unlocked: 1 };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.stars) && parsed.stars.length === fresh.stars.length) {
      fresh.stars = parsed.stars.map((n) => Math.max(0, Math.min(3, n | 0)));
      fresh.unlocked = Math.max(1, Math.min(fresh.stars.length, parsed.unlocked | 0 || 1));
    }
  } catch {
    // Storage may be unavailable (private mode); progress just stays in memory.
  }
  return fresh;
}

function saveProgress(world) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(world.progress));
  } catch {
    // In-memory progress still works for the session.
  }
}

export function cardIndex(levelIndex, hard) {
  return levelIndex * 2 + (hard ? 1 : 0);
}

export function levelTimeLimit(levelIndex, hard) {
  const base = LEVELS[levelIndex].timeLimit;
  return hard ? Math.round(base * HARD_MODE.timeScale) : base;
}

export function startLevel(world, levelIndex, hard = false) {
  world.levelIndex = levelIndex;
  world.hard = hard;
  world.phase = 'play';
  world.panels = [paintPanelCanvas(levelIndex, false), paintPanelCanvas(levelIndex, true)];
  world.foundOrder = [];
  world.foundAt = {};
  world.mistakes = 0;
  world.score = 0;
  world.combo = 0;
  world.comboT = 0;
  world.bestCombo = 0;
  world.timeLimit = levelTimeLimit(levelIndex, hard);
  world.timeLeft = world.timeLimit;
  world.hintsLeft = hard ? HARD_MODE.hints : RULES.hintsPerLevel;
  world.hintId = null;
  world.hintT = 0;
  world.hintCursor = 0;
  world.wrongMarks = [];
  world.floaters = [];
  world.pendingWinT = -1;
  world.result = null;
  world.magnify.on = false;
  world.magnify.held = false;
  world.cursor = { panel: 0, x: 300, y: 266, visible: false };
  world.announce = `${LEVELS[levelIndex].name}: find ${differencesForLevel(levelIndex).length} differences.`;
}

export function totalDifferences(world) {
  return differencesForLevel(world.levelIndex).length;
}

export function remainingCount(world) {
  return totalDifferences(world) - world.foundOrder.length;
}

export function heartsLeft(world) {
  return Math.max(0, RULES.hearts - Math.floor(world.mistakes / RULES.mistakesPerHeart));
}

function scoreScale(world) {
  return world.hard ? HARD_MODE.scoreScale : 1;
}

export function markAt(world, panel, x, y) {
  if (world.phase !== 'play' || world.pendingWinT >= 0) return 'ignored';
  const radiusScale = world.hard ? HARD_MODE.radiusScale : 1;
  const diff = findDifferenceAt(world.levelIndex, x, y, radiusScale);
  if (diff && world.foundOrder.includes(diff.id)) return 'already';
  if (diff) {
    registerFind(world, panel, diff);
    return 'found';
  }
  registerMiss(world, panel, x, y);
  return 'miss';
}

function registerFind(world, panel, diff) {
  world.combo = world.comboT > 0 ? world.combo + 1 : 1;
  world.comboT = RULES.comboWindow;
  world.bestCombo = Math.max(world.bestCombo, world.combo);
  const points = Math.round((SCORE.find + (world.combo - 1) * SCORE.comboStep) * scoreScale(world));
  world.score += points;
  world.foundOrder.push(diff.id);
  world.foundAt[diff.id] = world.animT;
  world.floaters.push({ panel, x: diff.x, y: diff.y - diff.r - 16, text: `+${points}`, t: 0 });
  if (world.combo >= 2) {
    world.floaters.push({ panel, x: diff.x, y: diff.y - diff.r - 44, text: `COMBO x${world.combo}`, t: 0, combo: true });
  }
  if (world.hintId === diff.id) {
    world.hintId = null;
    world.hintT = 0;
  }
  world.sfx.push(world.combo >= 3 ? 'combo' : 'find');
  world.announce = `Found: ${diff.label}. ${remainingCount(world)} to find.`;
  if (remainingCount(world) === 0) world.pendingWinT = 0.9;
}

function registerMiss(world, panel, x, y) {
  world.mistakes += 1;
  world.combo = 0;
  world.comboT = 0;
  world.score = Math.max(0, world.score + SCORE.wrong);
  world.timeLeft = Math.max(0, world.timeLeft - RULES.wrongTimePenalty);
  world.wrongMarks.push({ panel, x, y, t: 0 });
  world.sfx.push('wrong');
  world.announce = `Not a difference. Minus ${RULES.wrongTimePenalty} seconds.`;
  if (heartsLeft(world) <= 0) finishLose(world, 'hearts');
  else if (world.timeLeft <= 0) finishLose(world, 'time');
}

export function useHint(world) {
  if (world.phase !== 'play' || world.pendingWinT >= 0) return false;
  if (world.hintsLeft <= 0) {
    world.sfx.push('denied');
    return false;
  }
  const unfound = differencesForLevel(world.levelIndex).filter((d) => !world.foundOrder.includes(d.id));
  if (unfound.length === 0) return false;
  // Hint the unfound difference nearest to where the player is already
  // looking (crosshair first, then mouse), so the glow feels responsive
  // rather than teleporting attention across the scene.
  const focusX = world.cursor.visible ? world.cursor.x : world.mouse.px;
  const focusY = world.cursor.visible ? world.cursor.y : world.mouse.py;
  let target = unfound[0];
  let bestDist = Infinity;
  for (const diff of unfound) {
    const dist = Math.hypot(diff.x - focusX, diff.y - focusY);
    if (dist < bestDist) {
      bestDist = dist;
      target = diff;
    }
  }
  world.hintCursor += 1;
  world.hintsLeft -= 1;
  world.score = Math.max(0, world.score + SCORE.hint);
  world.hintId = target.id;
  world.hintT = 2.8;
  world.sfx.push('hint');
  world.announce = 'Hint: look inside the glowing ring.';
  return true;
}

export function completeLevel(world) {
  const timeBonus = Math.round(world.timeLeft) * SCORE.timeBonusPerSecond;
  world.score += timeBonus;
  const timeShare = world.timeLimit > 0 ? world.timeLeft / world.timeLimit : 0;
  let stars = 1;
  if (world.mistakes <= 3) stars = 2;
  if (world.mistakes <= 1 && timeShare >= 0.2) stars = 3;
  const attempts = world.foundOrder.length + world.mistakes;
  world.result = {
    stars,
    timeBonus,
    timeUsed: world.timeLimit - world.timeLeft,
    accuracy: attempts > 0 ? world.foundOrder.length / attempts : 1,
    score: world.score,
    bestCombo: world.bestCombo,
  };
  const idx = cardIndex(world.levelIndex, world.hard);
  world.progress.stars[idx] = Math.max(world.progress.stars[idx], stars);
  world.progress.unlocked = Math.min(world.progress.stars.length, Math.max(world.progress.unlocked, idx + 2));
  saveProgress(world);
  world.phase = 'win';
  world.pendingWinT = -1;
  world.sfx.push('win');
  world.announce = `Scene complete with ${stars} stars. Score ${world.score}.`;
}

function finishLose(world, reason) {
  world.phase = 'lose';
  world.loseReason = reason;
  world.result = {
    stars: 0,
    found: world.foundOrder.length,
    total: totalDifferences(world),
    score: world.score,
  };
  world.sfx.push('lose');
  world.announce = reason === 'time' ? 'Out of time.' : 'Out of hearts.';
}

export function nextCard(world) {
  const idx = cardIndex(world.levelIndex, world.hard);
  const next = idx + 1;
  if (next >= LEVELS.length * 2) return null;
  return { levelIndex: Math.floor(next / 2), hard: next % 2 === 1 };
}

export function togglePause(world) {
  if (world.phase === 'play') {
    world.phase = 'pause';
    world.sfx.push('click');
  } else if (world.phase === 'pause') {
    world.phase = 'play';
    world.sfx.push('click');
  }
}

export function updateWorld(world, dt) {
  if (world.frozen) return;
  world.animT += dt;
  for (const mark of world.wrongMarks) mark.t += dt;
  world.wrongMarks = world.wrongMarks.filter((m) => m.t < 0.95);
  for (const floater of world.floaters) floater.t += dt;
  world.floaters = world.floaters.filter((f) => f.t < 1.25);
  if (world.phase !== 'play') return;
  if (world.comboT > 0) {
    world.comboT -= dt;
    if (world.comboT <= 0) world.combo = 0;
  }
  if (world.hintT > 0) {
    world.hintT -= dt;
    if (world.hintT <= 0) world.hintId = null;
  }
  if (world.pendingWinT >= 0) {
    world.pendingWinT -= dt;
    if (world.pendingWinT < 0) completeLevel(world);
    return;
  }
  const before = Math.ceil(world.timeLeft);
  world.timeLeft = Math.max(0, world.timeLeft - dt);
  const after = Math.ceil(world.timeLeft);
  if (after !== before && after <= 10 && after > 0) world.sfx.push('tick');
  if (world.timeLeft <= 0) finishLose(world, 'time');
}
