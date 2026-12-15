// main.js — Twin Lanterns entry point: builds the world, applies a
// deterministic screenshot scene when the URL asks for one, wires input and
// audio, and runs the frame loop. All game rules live in world.js; this file
// only assembles and pumps.

import { PANEL, PANEL_X } from './config.js';
import { differencesForLevel } from './differences.js';
import { createWorld, markAt, startLevel, updateWorld, useHint } from './world.js';
import { renderGame } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { playSound } from './audio.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
canvas.width = 1280;
canvas.height = 720;
const ctx = canvas.getContext('2d');

function fitCanvasToWindow() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.style.width = `${Math.floor(1280 * scale)}px`;
  canvas.style.height = `${Math.floor(720 * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - 1280 * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - 720 * scale) / 2)}px`;
}
window.addEventListener('resize', fitCanvasToWindow);
fitCanvasToWindow();

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 1;
const world = createWorld(seed);
const shotName = params.get('shot');
if (shotName) applyShot(world, shotName);

attachInput(canvas, world);

// Never let the clock run while the tab is hidden: auto-pause mid-hunt.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && world.phase === 'play' && !world.frozen) {
    world.phase = 'pause';
    world.announce = 'Paused.';
  }
});
statusLine.textContent = 'Twin Lanterns: press Play, then click every difference between the two pictures.';

let lastAnnounce = '';
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  updateWorld(world, dt);
  renderGame(ctx, world);
  while (world.sfx.length > 0) playSound(world.sfx.shift(), world);
  if (world.announce && world.announce !== lastAnnounce) {
    lastAnnounce = world.announce;
    statusLine.textContent = world.announce;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-testing: stage coordinates of any
// difference, plus the same actions the input layer calls.
window.__spotdiff = {
  world,
  startLevel: (levelIndex, hard) => startLevel(world, levelIndex, hard),
  markAt: (panel, x, y) => markAt(world, panel, x, y),
  useHint: () => useHint(world),
  diffStagePos: (diffIndex, panel = 0) => {
    const diff = differencesForLevel(world.levelIndex)[diffIndex];
    return { x: PANEL_X[panel] + diff.x, y: PANEL.top + diff.y, id: diff.id };
  },
  panelStageOrigin: (panel) => ({ x: PANEL_X[panel], y: PANEL.top }),
};
