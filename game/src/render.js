// render.js — everything the player sees: the twin picture panels with their
// mirrored find markers, the timer bar and hearts, the big remaining counter
// with its dot progress, the hint glow and magnifier, plus the title, level
// select, pause and settlement screens. Buttons are registered into
// world.buttons as they are drawn so input.js can hit-test them.

import { LEVELS, PALETTE, PANEL, PANEL_X, RULES, TIMER_ZONES, VIEW } from './config.js';
import { differencesForLevel } from './differences.js';
import { cardIndex, heartsLeft, levelTimeLimit, remainingCount, totalDifferences } from './world.js';

const FONT = '"Segoe UI", "Trebuchet MS", Verdana, sans-serif';

function text(ctx, value, x, y, size, colour, align = 'center', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function rrect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function timerColour(share) {
  for (const zone of TIMER_ZONES) {
    if (share > zone.above) return zone.colour;
  }
  return TIMER_ZONES[TIMER_ZONES.length - 1].colour;
}

function drawButton(ctx, world, id, x, y, w, h, label, opts = {}) {
  const hovered = world.mouse.x >= x && world.mouse.x <= x + w && world.mouse.y >= y && world.mouse.y <= y + h;
  const disabled = Boolean(opts.disabled);
  const bg = disabled ? '#463a5e' : (opts.primary ? '#e8503a' : (hovered ? PALETTE.buttonHover : PALETTE.button));
  rrect(ctx, x, y, w, h, 10, bg);
  ctx.strokeStyle = opts.primary ? '#ffb3a0' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size ?? 19, disabled ? '#9a8fb0' : '#ffffff');
  world.buttons.push({ id, x, y, w, h, disabled });
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.fillStyle = filled ? PALETTE.heart : PALETTE.heartLost;
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.42);
  ctx.bezierCurveTo(x - size * 0.62, y - size * 0.1, x - size * 0.3, y - size * 0.55, x, y - size * 0.18);
  ctx.bezierCurveTo(x + size * 0.3, y - size * 0.55, x + size * 0.62, y - size * 0.1, x, y + size * 0.42);
  ctx.fill();
  if (filled) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(x - size * 0.18, y - size * 0.16, size * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStar(ctx, x, y, r, filled) {
  ctx.fillStyle = filled ? PALETTE.gold : '#55496e';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  if (filled) {
    ctx.strokeStyle = '#c98f1b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// ---------- play screen pieces ----------

function drawTopHud(ctx, world) {
  rrect(ctx, 0, 0, VIEW.width, 84, 0, PALETTE.hudBg);
  const level = LEVELS[world.levelIndex];
  text(ctx, `LEVEL ${world.levelIndex + 1} · ${level.name.toUpperCase()}${world.hard ? ' · HARD' : ''}`, 24, 26, 22, '#ffffff', 'left');
  text(ctx, `${level.difficulty} · ${totalDifferences(world)} differences`, 24, 56, 16, level.accent, 'left', 'normal');

  // Timer bar with big countdown digits — the time-pressure proxy.
  const share = world.timeLimit > 0 ? world.timeLeft / world.timeLimit : 0;
  const barX = 420;
  const barW = 330;
  rrect(ctx, barX, 18, barW, 20, 10, '#3a2b55');
  const pulse = world.timeLeft <= 10 && world.phase === 'play' ? 0.75 + 0.25 * Math.sin(world.animT * 10) : 1;
  ctx.globalAlpha = pulse;
  rrect(ctx, barX + 2, 20, Math.max(6, (barW - 4) * share), 16, 8, timerColour(share));
  ctx.globalAlpha = 1;
  text(ctx, formatTime(world.timeLeft), barX + barW + 62, 29, 34, timerColour(share));
  text(ctx, 'TIME', barX + barW / 2, 56, 13, '#b9a8d9', 'center', 'bold');
  if (world.mistakes > 0) text(ctx, `MISS x${world.mistakes}  (-${RULES.wrongTimePenalty}s each)`, barX + barW / 2, 72, 13, '#ff8fa0');

  // Hearts + score on the right.
  const hearts = heartsLeft(world);
  for (let i = 0; i < RULES.hearts; i++) drawHeart(ctx, 1050 + i * 40, 28, 30, i < hearts);
  text(ctx, `SCORE ${world.score}`, 1256, 60, 24, PALETTE.gold, 'right');
}

function drawPanels(ctx, world) {
  for (let p = 0; p < 2; p++) {
    const x = PANEL_X[p];
    const y = PANEL.top;
    rrect(ctx, x - 5, y - 5, PANEL.width + 10, PANEL.height + 10, 14, '#0f0a1e');
    ctx.drawImage(world.panels[p], x, y, PANEL.width, PANEL.height);
    ctx.strokeStyle = p === 0 ? '#8a6fd6' : '#ffb347';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 5, y - 5, PANEL.width + 10, PANEL.height + 10, 14);
    ctx.stroke();
    rrect(ctx, x + 10, y + 10, p === 0 ? 118 : 176, 26, 13, 'rgba(15,10,30,0.72)');
    text(ctx, p === 0 ? 'ORIGINAL' : 'SPOT THE CHANGES', x + (p === 0 ? 69 : 98), y + 24, 14, '#ffffff');
  }
  // Centre divider lantern.
  const midX = (PANEL_X[0] + PANEL.width + PANEL_X[1]) / 2;
  ctx.strokeStyle = '#4a3578';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(midX, PANEL.top + 10);
  ctx.lineTo(midX, PANEL.top + PANEL.height - 10);
  ctx.stroke();
  ctx.fillStyle = '#e8503a';
  ctx.beginPath();
  ctx.ellipse(midX, PANEL.top + PANEL.height / 2, 12, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2ec4b6';
  ctx.beginPath();
  ctx.ellipse(midX, PANEL.top + PANEL.height / 2 + 26, 12, 10, 0, 0, Math.PI * 2);
  ctx.fill();
}

function markerRadius(diff) {
  return Math.max(30, diff.r + 12);
}

function drawFoundMarkers(ctx, world) {
  const diffs = differencesForLevel(world.levelIndex);
  world.foundOrder.forEach((id, order) => {
    const diff = diffs.find((d) => d.id === id);
    if (!diff) return;
    const age = world.animT - (world.foundAt[id] ?? 0);
    const t = Math.min(1, age / 0.35);
    const scale = 1 + (1 - t) * 0.6 * Math.sin(t * Math.PI);
    const r = markerRadius(diff) * scale;
    for (let p = 0; p < 2; p++) {
      const cx = PANEL_X[p] + diff.x;
      const cy = PANEL.top + diff.y;
      ctx.strokeStyle = PALETTE.foundRing;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.found;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
      ctx.stroke();
      // Check badge at the top of the ring.
      ctx.fillStyle = PALETTE.found;
      ctx.beginPath();
      ctx.arc(cx, cy - r, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy - r);
      ctx.lineTo(cx - 2, cy - r + 5);
      ctx.lineTo(cx + 7, cy - r - 5);
      ctx.stroke();
      // Find-order number chip.
      ctx.fillStyle = '#241a33';
      ctx.beginPath();
      ctx.arc(cx + r * 0.72, cy + r * 0.72, 12, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, String(order + 1), cx + r * 0.72, cy + r * 0.72 + 1, 15, PALETTE.gold);
    }
  });
}

function drawWrongMarks(ctx, world) {
  for (const mark of world.wrongMarks) {
    const alpha = Math.max(0, 1 - mark.t / 0.95);
    const cx = PANEL_X[mark.panel] + mark.x;
    const cy = PANEL.top + mark.y;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = PALETTE.wrong;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 14);
    ctx.lineTo(cx + 14, cy + 14);
    ctx.moveTo(cx + 14, cy - 14);
    ctx.lineTo(cx - 14, cy + 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 24 + mark.t * 10, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawHintGlow(ctx, world) {
  if (!world.hintId) return;
  const diff = differencesForLevel(world.levelIndex).find((d) => d.id === world.hintId);
  if (!diff) return;
  const pulse = 1 + 0.1 * Math.sin(world.animT * 6);
  for (let p = 0; p < 2; p++) {
    const cx = PANEL_X[p] + diff.x;
    const cy = PANEL.top + diff.y;
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 86 * pulse);
    glow.addColorStop(0, 'rgba(84,216,255,0.30)');
    glow.addColorStop(1, 'rgba(84,216,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 86 * pulse, 0, Math.PI * 2);
    ctx.fill();
    // A generous region ring: it points at the neighbourhood, not the pixel.
    ctx.strokeStyle = PALETTE.hint;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.arc(cx, cy, 74 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawMagnifier(ctx, world) {
  if (!(world.magnify.on || world.magnify.held)) return;
  const R = RULES.magnifierRadius;
  const zoom = RULES.magnifierZoom;
  const srcSize = (R * 2) / zoom; // panel-local source window
  for (let p = 0; p < 2; p++) {
    const cx = PANEL_X[p] + world.magnify.x;
    const cy = PANEL.top + world.magnify.y;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      world.panels[p],
      (world.magnify.x - srcSize / 2) * 2,
      (world.magnify.y - srcSize / 2) * 2,
      srcSize * 2,
      srcSize * 2,
      cx - R,
      cy - R,
      R * 2,
      R * 2,
    );
    ctx.restore();
    ctx.strokeStyle = p === world.magnify.panel ? '#ffd93c' : 'rgba(255,255,255,0.75)';
    ctx.lineWidth = p === world.magnify.panel ? 5 : 3;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    if (p === world.magnify.panel) {
      ctx.strokeStyle = '#ffd93c';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + R * 0.7, cy + R * 0.7);
      ctx.lineTo(cx + R * 1.15, cy + R * 1.15);
      ctx.stroke();
      rrect(ctx, cx - 26, cy - R - 26, 52, 22, 11, 'rgba(15,10,30,0.8)');
      text(ctx, `${zoom}x`, cx, cy - R - 14, 14, '#ffd93c');
    }
  }
}

function drawCursor(ctx, world) {
  if (!world.cursor.visible || world.phase !== 'play') return;
  for (let p = 0; p < 2; p++) {
    const cx = PANEL_X[p] + world.cursor.x;
    const cy = PANEL.top + world.cursor.y;
    const active = p === world.cursor.panel;
    ctx.strokeStyle = active ? '#ffffff' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = active ? 3 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy); ctx.lineTo(cx - 8, cy);
    ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 24, cy);
    ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy - 8);
    ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 24);
    ctx.stroke();
    ctx.fillStyle = active ? '#ffd93c' : 'rgba(255,217,60,0.4)';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFloaters(ctx, world) {
  for (const floater of world.floaters) {
    const alpha = Math.max(0, 1 - floater.t / 1.25);
    const cx = PANEL_X[floater.panel] + floater.x;
    const cy = PANEL.top + floater.y - floater.t * 34;
    ctx.globalAlpha = alpha;
    ctx.font = `bold ${floater.combo ? 22 : 28}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(20,12,30,0.85)';
    ctx.strokeText(floater.text, cx, cy);
    ctx.fillStyle = floater.combo ? '#54d8ff' : PALETTE.gold;
    ctx.fillText(floater.text, cx, cy);
    ctx.globalAlpha = 1;
  }
}

function drawBottomBar(ctx, world) {
  rrect(ctx, 0, 628, VIEW.width, 92, 0, PALETTE.hudBg);
  drawButton(ctx, world, 'hint', 24, 646, 150, 46, `HINT x${world.hintsLeft}`, { disabled: world.hintsLeft <= 0 });
  drawButton(ctx, world, 'magnify', 186, 646, 150, 46, world.magnify.on ? 'ZOOM ON' : 'ZOOM (Z)');
  drawButton(ctx, world, 'pause', 348, 646, 120, 46, 'PAUSE');
  drawButton(ctx, world, 'restart', 480, 646, 140, 46, 'RESTART');
  drawButton(ctx, world, 'mute', 632, 646, 130, 46, world.muted ? 'SOUND OFF' : 'SOUND ON', { size: 16 });
  drawButton(ctx, world, 'levels', 774, 646, 130, 46, 'LEVELS');

  // The big remaining counter: found count, dot progress, still-to-find.
  const total = totalDifferences(world);
  const found = world.foundOrder.length;
  const remaining = remainingCount(world);
  text(ctx, `${remaining} TO FIND`, 1090, 668, 38, remaining === 0 ? '#3ddc84' : '#ffffff');
  text(ctx, `FOUND ${found}/${total}`, 1090, 694, 17, PALETTE.gold);
  const dotGap = 22;
  const dotStart = 1090 - ((total - 1) * dotGap) / 2;
  for (let i = 0; i < total; i++) {
    ctx.fillStyle = i < found ? PALETTE.found : '#55496e';
    ctx.beginPath();
    ctx.arc(dotStart + i * dotGap, 712, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (world.combo >= 2 && world.comboT > 0) {
    text(ctx, `COMBO x${world.combo}`, 1090, 639, 15, '#54d8ff');
  }
  text(ctx, 'Click a difference · Arrows/WASD + Enter · H hint · Z zoom · P pause · R restart', 640, 712, 13, '#8d7bb5', 'center', 'normal');
}

function drawPlayScreen(ctx, world) {
  drawTopHud(ctx, world);
  drawPanels(ctx, world);
  drawHintGlow(ctx, world);
  drawFoundMarkers(ctx, world);
  drawWrongMarks(ctx, world);
  drawMagnifier(ctx, world);
  drawCursor(ctx, world);
  drawFloaters(ctx, world);
  drawBottomBar(ctx, world);
}

// ---------- menu screens ----------

function drawBackdrop(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#241440');
  g.addColorStop(1, '#3d1d4e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // A string of festival bulbs along the top.
  ctx.strokeStyle = 'rgba(15,10,30,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.quadraticCurveTo(640, 84, 1280, 20);
  ctx.stroke();
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const x = 1280 * t;
    const y = (1 - t) * (1 - t) * 26 + 2 * (1 - t) * t * 84 + t * t * 20;
    ctx.fillStyle = ['#ffd93c', '#ff7eb6', '#54d8ff', '#7ed491'][i % 4];
    ctx.beginPath();
    ctx.arc(x, y + 9, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitleScreen(ctx, world) {
  drawBackdrop(ctx, world);
  text(ctx, 'TWIN LANTERNS', 640, 118, 64, '#ffd93c');
  text(ctx, '— Night Market Hunt —', 640, 166, 28, '#ffb3d9');
  text(ctx, 'Two pictures, one scene. Find every hidden difference before the lanterns dim.', 640, 204, 19, '#e8defc', 'center', 'normal');

  // A live preview: the Night Market pair, small, with two sample markers.
  const pw = 380;
  const ph = 337;
  const px = [236, 664];
  for (let p = 0; p < 2; p++) {
    ctx.drawImage(world.thumbs[0], px[p], 228, pw, ph);
    ctx.strokeStyle = p === 0 ? '#8a6fd6' : '#ffb347';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px[p], 228, pw, ph, 10);
    ctx.stroke();
  }
  const sample = differencesForLevel(0)[0];
  for (let p = 0; p < 2; p++) {
    const cx = px[p] + (sample.x / PANEL.width) * pw;
    const cy = 228 + (sample.y / PANEL.height) * ph;
    ctx.strokeStyle = PALETTE.foundRing;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawButton(ctx, world, 'play', 470, 588, 170, 54, 'PLAY', { primary: true, size: 24 });
  drawButton(ctx, world, 'levels', 660, 588, 170, 54, 'LEVELS', { size: 24 });
  text(ctx, 'Mouse or keyboard: click a difference, or move the crosshair with Arrows/WASD and press Enter.', 640, 668, 16, '#b9a8d9', 'center', 'normal');
  text(ctx, 'H hint · Z magnifier · P pause · R restart · M mute — five scenes, two modes each, 47 differences to hunt.', 640, 692, 16, '#b9a8d9', 'center', 'normal');
}

const DIFFICULTY_COLOURS = ['#3ddc84', '#7ed491', '#ffd93c', '#ff9f43', '#ff4757'];

function drawLevelCard(ctx, world, cardIdx, x, y, w, h) {
  const levelIndex = Math.floor(cardIdx / 2);
  const hard = cardIdx % 2 === 1;
  const level = LEVELS[levelIndex];
  const locked = cardIdx >= world.progress.unlocked;
  const focused = world.levelFocus === cardIdx;
  const diffCount = differencesForLevel(levelIndex).length;
  rrect(ctx, x, y, w, h, 12, locked ? '#2a2140' : '#33255a');
  ctx.strokeStyle = focused && !locked ? PALETTE.gold : 'rgba(255,255,255,0.22)';
  ctx.lineWidth = focused && !locked ? 4 : 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 8, w - 16, 104, 8);
  ctx.clip();
  // Centre-crop the scene so the thumbnail keeps the panel's proportions.
  ctx.drawImage(world.thumbs[levelIndex], 0, 290, 1200, 580, x + 8, y + 8, w - 16, 104);
  if (locked) {
    ctx.fillStyle = 'rgba(20,14,36,0.72)';
    ctx.fillRect(x + 8, y + 8, w - 16, 104);
  }
  ctx.restore();
  text(ctx, level.name.toUpperCase(), x + w / 2, y + 130, 17, locked ? '#8d7bb5' : '#ffffff');
  text(ctx, hard ? 'HARD MODE' : 'NORMAL', x + w / 2, y + 152, 14, hard ? '#ff8fa0' : '#b9a8d9');
  const chipColour = DIFFICULTY_COLOURS[Math.min(levelIndex + (hard ? 1 : 0), 4)];
  rrect(ctx, x + w / 2 - 52, y + 164, 104, 22, 11, chipColour);
  text(ctx, hard ? `${level.difficulty} +` : level.difficulty, x + w / 2, y + 176, 13, '#241a33');
  text(ctx, `${diffCount} DIFFERENCES · ${levelTimeLimit(levelIndex, hard)}s`, x + w / 2, y + 202, 13, '#e8defc');
  const stars = world.progress.stars[cardIdx];
  for (let s = 0; s < 3; s++) drawStar(ctx, x + w / 2 - 26 + s * 26, y + 224, 11, !locked && s < stars);
  if (locked) {
    // Padlock glyph.
    ctx.strokeStyle = '#b9a8d9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 52, 11, Math.PI, 0);
    ctx.stroke();
    rrect(ctx, x + w / 2 - 14, y + 52, 28, 22, 4, '#b9a8d9');
    text(ctx, 'LOCKED', x + w / 2, y + 92, 13, '#b9a8d9');
  } else {
    world.buttons.push({ id: `card:${cardIdx}`, x, y, w, h, disabled: false });
  }
}

function drawLevelSelect(ctx, world) {
  drawBackdrop(ctx, world);
  text(ctx, 'CHOOSE A SCENE', 640, 96, 44, '#ffd93c');
  const totalStars = world.progress.stars.reduce((a, b) => a + b, 0);
  text(ctx, `Five scenes, two modes each — differences and difficulty rise left to right.  Stars: ${totalStars}/30`, 640, 132, 17, '#e8defc', 'center', 'normal');
  const cardW = 232;
  const cardH = 246;
  const gapX = 16;
  const startX = (VIEW.width - (cardW * 5 + gapX * 4)) / 2;
  for (let i = 0; i < 10; i++) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    drawLevelCard(ctx, world, i, startX + col * (cardW + gapX), 156 + row * (cardH + 18), cardW, cardH);
  }
  text(ctx, 'Row 1: Normal mode · Row 2: Hard mode (tighter clock, stricter clicks, richer score)', 640, 692, 15, '#b9a8d9', 'center', 'normal');
  drawButton(ctx, world, 'title', 24, 668, 130, 40, 'TITLE');
}

// ---------- overlays ----------

function drawSettlementCard(ctx, world, title, titleColour, lines, buttons) {
  ctx.fillStyle = 'rgba(12,8,24,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 520;
  const h = 448;
  const x = (VIEW.width - w) / 2;
  const y = 128;
  rrect(ctx, x, y, w, h, 18, '#2b1d47');
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.stroke();
  text(ctx, title, VIEW.width / 2, y + 48, 38, titleColour);
  lines.forEach((line, i) => {
    text(ctx, line.text, VIEW.width / 2, y + line.dy, line.size ?? 22, line.colour ?? '#ffffff', 'center', line.weight ?? 'bold');
  });
  buttons.forEach((btn, i) => {
    drawButton(ctx, world, btn.id, VIEW.width / 2 - 110, y + h - 62 - (buttons.length - 1 - i) * 56, 220, 46, btn.label, { primary: i === 0, size: 20 });
  });
}

function drawWinOverlay(ctx, world) {
  const r = world.result;
  drawSettlementCard(ctx, world, 'SCENE COMPLETE!', '#3ddc84', [
    { text: `Time ${formatTime(r.timeUsed)} · Accuracy ${Math.round(r.accuracy * 100)}%`, dy: 156, size: 22 },
    { text: `Misses ${world.mistakes} · Best combo x${r.bestCombo}`, dy: 188, size: 20, colour: '#b9a8d9', weight: 'normal' },
    { text: `Time bonus +${r.timeBonus}`, dy: 220, size: 22, colour: PALETTE.gold },
    { text: `SCORE ${r.score}`, dy: 254, size: 34, colour: '#ffffff' },
  ], [
    { id: 'next', label: 'NEXT LEVEL' },
    { id: 'replay', label: 'REPLAY' },
    { id: 'levels', label: 'LEVELS' },
  ]);
  for (let s = 0; s < 3; s++) drawStar(ctx, VIEW.width / 2 - 70 + s * 70, 128 + 104, 30, s < r.stars);
}

function drawLoseOverlay(ctx, world) {
  const r = world.result;
  drawSettlementCard(ctx, world, world.loseReason === 'time' ? 'OUT OF TIME' : 'OUT OF HEARTS', '#ff8fa0', [
    { text: `You found ${r.found} of ${r.total} differences`, dy: 130, size: 24 },
    { text: 'The lanterns are still lit — hunt again!', dy: 166, size: 19, colour: '#b9a8d9', weight: 'normal' },
    { text: `SCORE ${r.score}`, dy: 212, size: 30 },
  ], [
    { id: 'replay', label: 'TRY AGAIN' },
    { id: 'levels', label: 'LEVELS' },
  ]);
}

function drawPauseOverlay(ctx, world) {
  drawSettlementCard(ctx, world, 'PAUSED', '#ffd93c', [
    { text: 'Click a difference, or Arrows/WASD + Enter', dy: 130, size: 19, weight: 'normal' },
    { text: 'H hint · Z magnifier · P resume · R restart · M mute', dy: 162, size: 19, weight: 'normal' },
    { text: `${remainingCount(world)} differences still hiding`, dy: 202, size: 22, colour: PALETTE.gold },
  ], [
    { id: 'resume', label: 'RESUME' },
    { id: 'restart', label: 'RESTART' },
    { id: 'levels', label: 'LEVELS' },
  ]);
}

export function renderGame(ctx, world) {
  world.buttons = [];
  ctx.fillStyle = '#141021';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (world.phase === 'title') {
    drawTitleScreen(ctx, world);
    return;
  }
  if (world.phase === 'levels') {
    drawLevelSelect(ctx, world);
    return;
  }
  drawPlayScreen(ctx, world);
  if (world.phase === 'win') drawWinOverlay(ctx, world);
  else if (world.phase === 'lose') drawLoseOverlay(ctx, world);
  else if (world.phase === 'pause') drawPauseOverlay(ctx, world);
}
