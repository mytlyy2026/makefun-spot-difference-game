// input.js — mouse and keyboard for Twin Lanterns: panel clicks that mark
// differences, button presses, the hold-to-magnify gesture, and the full
// keyboard hunt (Arrows/WASD crosshair, Enter to mark, H/Z/P/R/M shortcuts,
// arrow-key focus on the level cards).

import { PANEL, PANEL_X } from './config.js';
import { markAt, nextCard, startLevel, togglePause, useHint } from './world.js';
import { unlockAudio } from './audio.js';

function toStage(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

function panelAt(stageX, stageY) {
  for (let p = 0; p < 2; p++) {
    const px = stageX - PANEL_X[p];
    const py = stageY - PANEL.top;
    if (px >= 0 && px <= PANEL.width && py >= 0 && py <= PANEL.height) {
      return { panel: p, x: px, y: py };
    }
  }
  return null;
}

function buttonAt(world, x, y) {
  for (let i = world.buttons.length - 1; i >= 0; i--) {
    const b = world.buttons[i];
    if (!b.disabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}

export function pressButton(world, id) {
  world.sfx.push('click');
  if (id.startsWith('card:')) {
    const idx = Number(id.slice(5));
    startLevel(world, Math.floor(idx / 2), idx % 2 === 1);
    return;
  }
  switch (id) {
    case 'play': {
      // Start at the first unfinished unlocked card.
      let idx = world.progress.stars.findIndex((s, i) => s === 0 && i < world.progress.unlocked);
      if (idx < 0) idx = 0;
      startLevel(world, Math.floor(idx / 2), idx % 2 === 1);
      break;
    }
    case 'levels':
      world.phase = 'levels';
      break;
    case 'title':
      world.phase = 'title';
      break;
    case 'hint':
      useHint(world);
      break;
    case 'magnify':
      world.magnify.on = !world.magnify.on;
      break;
    case 'pause':
    case 'resume':
      togglePause(world);
      break;
    case 'restart':
    case 'replay':
      startLevel(world, world.levelIndex, world.hard);
      break;
    case 'mute':
      world.muted = !world.muted;
      break;
    case 'next': {
      const next = nextCard(world);
      if (next) startLevel(world, next.levelIndex, next.hard);
      else world.phase = 'levels';
      break;
    }
    default:
      break;
  }
}

export function attachInput(canvas, world) {
  let downAt = 0;
  let downPos = null;
  let holdTimer = null;

  canvas.addEventListener('pointermove', (event) => {
    const pos = toStage(canvas, event);
    world.mouse.x = pos.x;
    world.mouse.y = pos.y;
    const hit = panelAt(pos.x, pos.y);
    if (hit) {
      world.mouse.panel = hit.panel;
      world.mouse.px = hit.x;
      world.mouse.py = hit.y;
      world.magnify.panel = hit.panel;
      world.magnify.x = hit.x;
      world.magnify.y = hit.y;
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    const pos = toStage(canvas, event);
    downAt = performance.now();
    downPos = pos;
    const hit = panelAt(pos.x, pos.y);
    if (hit && world.phase === 'play') {
      holdTimer = setTimeout(() => {
        world.magnify.held = true;
        world.magnify.panel = hit.panel;
        world.magnify.x = hit.x;
        world.magnify.y = hit.y;
      }, 240);
    }
  });

  canvas.addEventListener('pointerup', (event) => {
    const pos = toStage(canvas, event);
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    const wasHeld = world.magnify.held;
    world.magnify.held = false;
    if (wasHeld) return; // a magnifier hold is not a mark
    const moved = downPos ? Math.hypot(pos.x - downPos.x, pos.y - downPos.y) : 99;
    if (performance.now() - downAt > 450 || moved > 10) return;
    const button = buttonAt(world, pos.x, pos.y);
    if (button) {
      pressButton(world, button.id);
      return;
    }
    if (world.phase === 'play') {
      const hit = panelAt(pos.x, pos.y);
      if (hit) {
        world.cursor.visible = false;
        markAt(world, hit.panel, hit.x, hit.y);
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    unlockAudio();
    const key = event.key;
    const lower = key.toLowerCase();
    const moveKeys = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '];
    if (moveKeys.includes(lower)) event.preventDefault();

    if (world.phase === 'levels') {
      if (lower === 'arrowright' || lower === 'd') world.levelFocus = Math.min(9, world.levelFocus + 1);
      else if (lower === 'arrowleft' || lower === 'a') world.levelFocus = Math.max(0, world.levelFocus - 1);
      else if (lower === 'arrowdown' || lower === 's') world.levelFocus = Math.min(9, world.levelFocus + 5);
      else if (lower === 'arrowup' || lower === 'w') world.levelFocus = Math.max(0, world.levelFocus - 5);
      else if (lower === 'enter' && world.levelFocus < world.progress.unlocked) {
        pressButton(world, `card:${world.levelFocus}`);
      } else if (/^[0-9]$/.test(lower)) {
        const idx = lower === '0' ? 9 : Number(lower) - 1;
        if (idx < world.progress.unlocked) pressButton(world, `card:${idx}`);
        else world.levelFocus = idx;
      } else if (lower === 'escape') world.phase = 'title';
      return;
    }
    if (world.phase === 'title') {
      if (lower === 'enter') pressButton(world, 'play');
      else if (lower === 'l') world.phase = 'levels';
      return;
    }
    if (world.phase === 'win') {
      if (lower === 'enter') pressButton(world, 'next');
      else if (lower === 'r') pressButton(world, 'replay');
      else if (lower === 'escape') world.phase = 'levels';
      return;
    }
    if (world.phase === 'lose') {
      if (lower === 'enter' || lower === 'r') pressButton(world, 'replay');
      else if (lower === 'escape') world.phase = 'levels';
      return;
    }
    if (lower === 'p' || lower === 'escape') {
      togglePause(world);
      return;
    }
    if (world.phase !== 'play') return;

    const step = event.shiftKey ? 4 : 16;
    const cursor = world.cursor;
    if (lower === 'arrowleft' || lower === 'a') { cursor.x -= step; cursor.visible = true; }
    else if (lower === 'arrowright' || lower === 'd') { cursor.x += step; cursor.visible = true; }
    else if (lower === 'arrowup' || lower === 'w') { cursor.y -= step; cursor.visible = true; }
    else if (lower === 'arrowdown' || lower === 's') { cursor.y += step; cursor.visible = true; }
    else if (lower === 'tab') {
      event.preventDefault();
      cursor.panel = 1 - cursor.panel;
      cursor.visible = true;
    } else if (lower === 'enter' || lower === ' ') {
      cursor.visible = true;
      markAt(world, cursor.panel, cursor.x, cursor.y);
    } else if (lower === 'h') useHint(world);
    else if (lower === 'z') {
      world.magnify.on = !world.magnify.on;
      world.magnify.panel = cursor.visible ? cursor.panel : world.mouse.panel >= 0 ? world.mouse.panel : 0;
      world.magnify.x = cursor.visible ? cursor.x : world.mouse.px;
      world.magnify.y = cursor.visible ? cursor.y : world.mouse.py;
    } else if (lower === 'm') world.muted = !world.muted;
    else if (lower === 'l') world.phase = 'levels';
    else if (lower === 'r') startLevel(world, world.levelIndex, world.hard);

    cursor.x = Math.max(8, Math.min(PANEL.width - 8, cursor.x));
    cursor.y = Math.max(8, Math.min(PANEL.height - 8, cursor.y));
    if (world.magnify.on && cursor.visible) {
      world.magnify.panel = cursor.panel;
      world.magnify.x = cursor.x;
      world.magnify.y = cursor.y;
    }
  });
}
