// scenes.js — the five original Twin Lanterns scenes, drawn entirely with
// Canvas vector shapes (no image files). drawScene(ctx, level, altered) paints
// one 600 x 532 panel: altered=false is the original picture, altered=true is
// the right-hand picture with that level's differences applied. The branch
// points are named after the difference ids in differences.js.

import { makeRng, rngRange } from './random.js';

// ---------- small drawing helpers ----------

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rrect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function strokeLine(ctx, x1, y1, x2, y2, width, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function skyGradient(ctx, top, bottom, height = 532) {
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 600, height);
}

function signBoard(ctx, x, y, w, h, text, board, ink, fontSize = 24) {
  rrect(ctx, x - w / 2, y - h / 2, w, h, 8, board);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `bold ${fontSize}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

function drawLantern(ctx, x, y, r, body, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.1);
    g.addColorStop(0, 'rgba(255,205,90,0.35)');
    g.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  strokeLine(ctx, x, y - r - 14, x, y - r * 0.8, 3, '#3a2b20');
  ellipse(ctx, x, y, r, r * 0.82, body);
  ctx.strokeStyle = 'rgba(60,30,10,0.35)';
  ctx.lineWidth = 2;
  for (const f of [-0.55, -0.25, 0, 0.25, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + 2, r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rrect(ctx, x - r * 0.32, y - r * 0.95, r * 0.64, r * 0.22, 3, '#8a5a2b');
  rrect(ctx, x - r * 0.32, y + r * 0.74, r * 0.64, r * 0.22, 3, '#8a5a2b');
  strokeLine(ctx, x, y + r * 0.95, x, y + r * 1.35, 3, '#d9a441');
  circle(ctx, x, y + r * 1.42, 4, '#d9a441');
}

function drawPerson(ctx, x, y, h, coat, skin = '#f2c79b') {
  circle(ctx, x, y - h * 0.88, h * 0.13, skin);
  rrect(ctx, x - h * 0.16, y - h * 0.76, h * 0.32, h * 0.5, h * 0.1, coat);
  rrect(ctx, x - h * 0.15, y - h * 0.28, h * 0.12, h * 0.28, 3, '#33304a');
  rrect(ctx, x + h * 0.03, y - h * 0.28, h * 0.12, h * 0.28, 3, '#33304a');
}

function drawStars(ctx, seed, count, colour = 'rgba(255,255,255,0.85)') {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const x = rngRange(rng, 8, 592);
    const y = rngRange(rng, 6, 190);
    circle(ctx, x, y, rngRange(rng, 1, 2.4), colour);
  }
}

// ---------- Level 1: Night Market ----------

function drawNightMarket(ctx, altered) {
  skyGradient(ctx, '#1b1440', '#4a2358', 360);
  drawStars(ctx, 11, 46);
  circle(ctx, 556, 44, 17, '#f7ead0');
  circle(ctx, 548, 38, 14, '#1b1440');

  // Back-row rooftops with lit windows.
  ctx.fillStyle = '#2a1a4a';
  ctx.fillRect(0, 168, 600, 170);
  const winRng = makeRng(21);
  for (let i = 0; i < 26; i++) {
    const x = 14 + (i % 9) * 66 + rngRange(winRng, 0, 10);
    const y = 188 + Math.floor(i / 9) * 44 + rngRange(winRng, 0, 8);
    rrect(ctx, x, y, 16, 20, 2, i % 3 === 0 ? '#ffd98a' : '#57407e');
  }
  poly(ctx, [[0, 168], [90, 128], [180, 168]], '#241440');
  poly(ctx, [[210, 168], [320, 120], [430, 168]], '#241440');
  poly(ctx, [[450, 168], [530, 132], [600, 168]], '#241440');

  // String of bulbs across the top; the altered picture lights one extra.
  ctx.strokeStyle = 'rgba(20,12,30,0.8)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.quadraticCurveTo(300, 96, 600, 34);
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = 600 * t;
    const y = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * 96 + t * t * 34;
    if (i === 8 && !altered) { // extra-bulb: dark socket in the original
      circle(ctx, x, y + 7, 4, '#4a3a5e');
      continue;
    }
    circle(ctx, x, y + 8, 6, i % 2 ? '#ffd98a' : '#ffb347');
    circle(ctx, x, y + 8, 11, 'rgba(255,190,90,0.18)');
  }

  // lantern-colour + lantern-size
  drawLantern(ctx, 118, 96, 30, altered ? '#2ec4b6' : '#e8503a');
  drawLantern(ctx, 538, 186, altered ? 17 : 27, '#f4a259');
  drawLantern(ctx, 330, 78, 15, '#e86a92');
  drawLantern(ctx, 40, 250, 13, '#ffd166');

  // Left stall with striped awning (awning-pattern).
  poly(ctx, [[62, 238], [234, 238], [216, 192], [80, 192]], '#8a4b2a');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(62, 238); ctx.lineTo(234, 238); ctx.lineTo(216, 192); ctx.lineTo(80, 192);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e8503a' : (altered ? '#ffd93c' : '#fff3e0');
    ctx.fillRect(62 + i * 29, 188, 29, 54);
  }
  ctx.restore();
  rrect(ctx, 78, 238, 140, 12, 3, '#6e3a1f');
  rrect(ctx, 84, 250, 128, 84, 4, '#a9713f');
  for (let i = 0; i < 4; i++) { // jars on the counter
    rrect(ctx, 96 + i * 30, 268, 20, 30, 5, ['#e86a92', '#ffd166', '#7ed491', '#7ec8e3'][i]);
    rrect(ctx, 100 + i * 30, 262, 12, 8, 2, '#5b3a22');
  }
  rrect(ctx, 84, 306, 128, 10, 3, '#6e3a1f');

  // Centre soup stall (sign-wording).
  signBoard(ctx, 302, 152, 128, 42, altered ? 'SOAP' : 'SOUP', '#ffd93c', '#7a2e1d', 28);
  strokeLine(ctx, 252, 128, 252, 196, 5, '#5b3a22');
  strokeLine(ctx, 352, 128, 352, 196, 5, '#5b3a22');
  rrect(ctx, 240, 196, 124, 96, 5, '#b3543f');
  rrect(ctx, 240, 196, 124, 14, 5, '#8a3b2c');
  ellipse(ctx, 302, 250, 34, 12, '#5b3a22'); // steaming pot
  ellipse(ctx, 302, 246, 30, 9, '#ffb347');
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.moveTo(302 + dx, 236);
    ctx.quadraticCurveTo(296 + dx, 224, 304 + dx, 214);
    ctx.stroke();
  }
  for (let i = 0; i < 3; i++) ellipse(ctx, 262 + i * 40, 280, 13, 6, '#fff3e0');

  // Right stall, plain.
  poly(ctx, [[420, 250], [580, 250], [564, 210], [436, 210]], '#3f7d6b');
  rrect(ctx, 434, 250, 132, 80, 4, '#7a5c3e');
  for (let i = 0; i < 3; i++) circle(ctx, 462 + i * 38, 286, 13, ['#e8503a', '#ffd166', '#e86a92'][i]);

  // Ground.
  ctx.fillStyle = '#3a2547';
  ctx.fillRect(0, 338, 600, 194);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let y = 372; y < 532; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(600, y); ctx.stroke(); }
  for (let x = 20; x < 600; x += 52) { ctx.beginPath(); ctx.moveTo(x, 338); ctx.lineTo(x - 14, 532); ctx.stroke(); }
  ellipse(ctx, 300, 470, 280, 40, 'rgba(255,180,90,0.08)');

  // Dumpling steamer (dumpling-count).
  rrect(ctx, 150, 372, 92, 14, 5, '#8a5a2b');
  rrect(ctx, 146, 386, 100, 16, 5, '#a9713f');
  const dumplings = altered ? 3 : 5;
  for (let i = 0; i < dumplings; i++) {
    const x = 164 + i * 17 + (altered ? 12 : 0);
    ellipse(ctx, x, 366, 9, 7, '#fff6e8');
    ctx.strokeStyle = '#d9b98a';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, 364, 5, Math.PI, 0); ctx.stroke();
  }
  rrect(ctx, 168, 402, 8, 34, 3, '#6e3a1f');
  rrect(ctx, 218, 402, 8, 34, 3, '#6e3a1f');

  // Stool (stool-moved).
  const stoolX = altered ? 412 : 380;
  rrect(ctx, stoolX - 20, 440, 40, 10, 4, '#c0392b');
  rrect(ctx, stoolX - 16, 450, 7, 26, 2, '#7a2e1d');
  rrect(ctx, stoolX + 9, 450, 7, 26, 2, '#7a2e1d');

  // Crate with a cat (cat-vanished).
  rrect(ctx, 448, 424, 62, 44, 4, '#a9713f');
  ctx.strokeStyle = '#6e3a1f';
  ctx.lineWidth = 3;
  ctx.strokeRect(452, 428, 54, 36);
  strokeLine(ctx, 452, 446, 506, 446, 3, '#6e3a1f');
  if (!altered) {
    ellipse(ctx, 478, 418, 20, 11, '#2e2440');
    circle(ctx, 494, 408, 9, '#2e2440');
    poly(ctx, [[488, 402], [490, 394], [494, 401]], '#2e2440');
    poly(ctx, [[496, 401], [500, 394], [501, 402]], '#2e2440');
    ctx.strokeStyle = '#2e2440';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(460, 420); ctx.quadraticCurveTo(448, 408, 454, 398); ctx.stroke();
    circle(ctx, 496, 407, 1.8, '#ffd93c');
  }

  // Foreground clutter so the market floor is worth studying too.
  ellipse(ctx, 120, 508, 90, 14, 'rgba(232,106,146,0.16)');
  ellipse(ctx, 470, 512, 100, 14, 'rgba(126,200,227,0.14)');
  rrect(ctx, 36, 430, 44, 34, 4, '#a9713f');
  ctx.strokeStyle = '#6e3a1f';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(40, 434, 36, 26);
  rrect(ctx, 44, 404, 30, 26, 4, '#c08a4e');
  ellipse(ctx, 566, 452, 16, 8, '#8a5a2b');
  rrect(ctx, 550, 452, 32, 40, 7, '#7a5c3e');
  rrect(ctx, 550, 464, 32, 5, 2, '#5b3a22');
  strokeLine(ctx, 262, 470, 262, 512, 4, '#5b3a22');
  drawLantern(ctx, 262, 462, 11, '#ffd166', false);
  strokeLine(ctx, 352, 470, 352, 512, 4, '#5b3a22');
  drawLantern(ctx, 352, 462, 11, '#e86a92', false);

  drawPerson(ctx, 120, 486, 92, '#3f7d6b');
  drawPerson(ctx, 300, 492, 100, '#e86a92');
  drawPerson(ctx, 540, 488, 88, '#4a6fa5');
}

// ---------- Level 2: Harbor Dawn ----------

function drawHarborDawn(ctx, altered) {
  skyGradient(ctx, '#7ec8e3', '#ffd9a0', 300);
  // sun-size
  const sunR = altered ? 38 : 26;
  circle(ctx, 522, 82, sunR * 1.7, 'rgba(255,190,90,0.25)');
  circle(ctx, 522, 82, sunR, '#ffb347');
  circle(ctx, 522, 82, sunR * 0.72, '#ffd93c');

  // Clouds.
  for (const [x, y, s] of [[120, 70, 1], [300, 46, 0.8], [420, 120, 0.7]]) {
    ellipse(ctx, x, y, 46 * s, 15 * s, 'rgba(255,255,255,0.85)');
    ellipse(ctx, x + 26 * s, y + 4 * s, 32 * s, 12 * s, 'rgba(255,255,255,0.85)');
  }

  // Gulls (gull-vanished).
  const gull = (x, y, s) => {
    ctx.strokeStyle = '#3d4a5c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 14 * s, y);
    ctx.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
    ctx.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 14 * s, y);
    ctx.stroke();
  };
  gull(180, 110, 1);
  gull(270, 76, 0.8);
  if (!altered) gull(422, 88, 1.1);
  gull(360, 140, 0.7);

  // Sea.
  const sea = ctx.createLinearGradient(0, 300, 0, 532);
  sea.addColorStop(0, '#4aa3c7');
  sea.addColorStop(1, '#2b6f9e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, 600, 232);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2.5;
  const waveRng = makeRng(31);
  for (let i = 0; i < 22; i++) {
    const x = rngRange(waveRng, 10, 560);
    const y = rngRange(waveRng, 316, 516);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 10, y - 5, x + 20, y);
    ctx.stroke();
  }
  ellipse(ctx, 522, 330, 60, 8, 'rgba(255,200,100,0.35)');

  // Lighthouse (lighthouse-pattern).
  poly(ctx, [[20, 300], [140, 300], [110, 262], [50, 262]], '#6b7a8a');
  poly(ctx, [[64, 262], [100, 262], [94, 150], [70, 150]], '#f4f1e8');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(64, 262); ctx.lineTo(100, 262); ctx.lineTo(94, 150); ctx.lineTo(70, 150);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = altered ? '#3a6fd8' : '#e8503a';
  ctx.fillRect(60, 178, 44, 20);
  ctx.fillRect(60, 222, 44, 20);
  ctx.restore();
  rrect(ctx, 66, 128, 32, 24, 3, '#33304a');
  circle(ctx, 82, 140, 8, '#ffd93c');
  poly(ctx, [[60, 128], [82, 108], [104, 128]], '#e8503a');
  rrect(ctx, 76, 238, 12, 24, 5, '#33304a');

  // Fishing boat (sail-colour).
  strokeLine(ctx, 182, 196, 182, 320, 6, '#6e4a2a');
  poly(ctx, [[188, 204], [188, 300], [248, 300]], altered ? '#ff8c42' : '#fff6e8');
  poly(ctx, [[176, 216], [176, 300], [128, 300]], '#ffe8c8');
  poly(ctx, [[110, 318], [262, 318], [238, 352], [132, 352]], '#b3543f');
  rrect(ctx, 110, 312, 152, 10, 4, '#8a3b2c');
  circle(ctx, 150, 334, 5, '#ffd93c');
  circle(ctx, 186, 334, 5, '#ffd93c');
  circle(ctx, 222, 334, 5, '#ffd93c');
  drawPerson(ctx, 200, 322, 56, '#3f7d6b');

  // Pier sign (pier-wording).
  strokeLine(ctx, 332, 156, 332, 300, 7, '#6e4a2a');
  signBoard(ctx, 332, 138, 118, 40, altered ? 'PIER 8' : 'PIER 3', '#2b6f9e', '#ffffff', 24);

  // Dock.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, 420, 600, 18);
  for (let x = 8; x < 600; x += 42) rrect(ctx, x, 438, 12, 40, 2, '#6e4a2a');
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(0, 478, 600, 54);

  // Net of fish (fish-count).
  strokeLine(ctx, 430, 250, 462, 292, 4, '#6e4a2a');
  strokeLine(ctx, 494, 250, 462, 292, 4, '#6e4a2a');
  rrect(ctx, 420, 244, 84, 10, 4, '#6e4a2a');
  ctx.strokeStyle = 'rgba(240,240,230,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(462, 330, 40, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (const dx of [-24, -8, 8, 24]) strokeLine(ctx, 462 + dx, 300, 462 + dx * 0.6, 360, 1.6, 'rgba(240,240,230,0.6)');
  const fishCount = altered ? 6 : 4;
  const fishSpots = [[444, 320], [472, 314], [458, 340], [480, 340], [440, 344], [466, 352]];
  for (let i = 0; i < fishCount; i++) {
    const [fx, fy] = fishSpots[i];
    ellipse(ctx, fx, fy, 11, 5, '#cfe8f5');
    poly(ctx, [[fx + 10, fy], [fx + 18, fy - 5], [fx + 18, fy + 5]], '#9fd0e8');
    circle(ctx, fx - 5, fy - 1, 1.6, '#24405c');
  }

  // Crate stack (crates-moved).
  const crateX = altered ? 316 : 288;
  rrect(ctx, crateX, 428, 44, 34, 3, '#a9713f');
  rrect(ctx, crateX + 6, 398, 34, 30, 3, '#c08a4e');
  ctx.strokeStyle = '#6e4a2a';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(crateX + 3, 431, 38, 28);
  ctx.strokeRect(crateX + 9, 401, 28, 24);

  // Buoy (extra-buoy).
  if (altered) {
    poly(ctx, [[510, 446], [534, 446], [522, 420]], '#e8503a');
    rrect(ctx, 512, 436, 20, 7, 2, '#ffffff');
    circle(ctx, 522, 416, 5, '#ffd93c');
    ellipse(ctx, 522, 450, 20, 5, 'rgba(255,255,255,0.4)');
  }

  // Distant boat + barrels.
  poly(ctx, [[420, 288], [470, 288], [460, 300], [430, 300]], '#5a6b7d');
  poly(ctx, [[445, 262], [445, 286], [462, 286]], '#e8eef2');
  rrect(ctx, 96, 440, 26, 36, 6, '#7a5c3e');
  rrect(ctx, 128, 448, 22, 28, 6, '#8a6a44');
  // Dock planks, a coiled rope and a bucket on the foreground boards.
  ctx.strokeStyle = 'rgba(90,58,32,0.45)';
  ctx.lineWidth = 2;
  for (const y of [494, 510]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(600, y); ctx.stroke(); }
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(216, 504, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(216, 504, 8, 0, Math.PI * 2); ctx.stroke();
  poly(ctx, [[416, 492], [440, 492], [436, 514], [420, 514]], '#5aa8c7');
  ctx.strokeStyle = '#3d7ea6';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(428, 492, 11, Math.PI, 0); ctx.stroke();
  drawPerson(ctx, 560, 470, 84, '#e86a92');
}

// ---------- Level 3: Greenhouse ----------

function drawGreenhouse(ctx, altered) {
  skyGradient(ctx, '#d8f3dc', '#a8d5a2', 532);
  // Glass roof arcs.
  ctx.strokeStyle = 'rgba(90,140,110,0.5)';
  ctx.lineWidth = 5;
  for (const r of [150, 230, 310]) {
    ctx.beginPath();
    ctx.arc(300, 470, r + 180, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * (1.08 + i * 0.14);
    strokeLine(ctx, 300, 470, 300 + Math.cos(a) * 490, 470 + Math.sin(a) * 490, 3, 'rgba(90,140,110,0.35)');
  }
  circle(ctx, 540, 60, 26, 'rgba(255,217,61,0.8)');
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  poly(ctx, [[60, 0], [180, 0], [90, 532], [0, 532]], 'rgba(255,255,255,0.10)');

  // Floor.
  ctx.fillStyle = '#8a6a44';
  ctx.fillRect(0, 470, 600, 62);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 600; x += 60) { ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x - 20, 532); ctx.stroke(); }

  // Apple tree (apple-count).
  strokeLine(ctx, 112, 300, 112, 210, 12, '#6e4a2a');
  circle(ctx, 112, 168, 56, '#4a9e57');
  circle(ctx, 76, 196, 34, '#57b368');
  circle(ctx, 148, 196, 34, '#3f8f4d');
  const apples = altered ? 3 : 5;
  const appleSpots = [[92, 160], [128, 150], [112, 190], [82, 196], [140, 182]];
  for (let i = 0; i < apples; i++) {
    circle(ctx, appleSpots[i][0], appleSpots[i][1], 8, '#e8503a');
    strokeLine(ctx, appleSpots[i][0], appleSpots[i][1] - 7, appleSpots[i][0] + 3, appleSpots[i][1] - 12, 2, '#4a7c3a');
  }
  rrect(ctx, 84, 300, 56, 36, 5, '#b3543f');
  rrect(ctx, 80, 294, 64, 10, 4, '#8a3b2c');

  // Sign (fern-wording).
  strokeLine(ctx, 302, 126, 302, 180, 6, '#6e4a2a');
  signBoard(ctx, 302, 108, 118, 38, altered ? 'FERNS' : 'FERN', '#2d6a4f', '#ffffff', 24);

  // Butterfly (butterfly-vanished).
  if (!altered) {
    ellipse(ctx, 420, 142, 14, 9, '#ff9f43');
    ellipse(ctx, 444, 142, 14, 9, '#ff9f43');
    ellipse(ctx, 422, 156, 10, 7, '#ffb35c');
    ellipse(ctx, 442, 156, 10, 7, '#ffb35c');
    rrect(ctx, 429, 134, 6, 26, 3, '#5b3a22');
    circle(ctx, 416, 140, 3, '#7a2e1d');
    circle(ctx, 448, 140, 3, '#7a2e1d');
  }
  ellipse(ctx, 520, 120, 10, 6, '#c77dff');
  ellipse(ctx, 538, 120, 10, 6, '#c77dff');
  rrect(ctx, 527, 114, 4, 16, 2, '#5b3a22');

  // Big flower (flower-colour).
  strokeLine(ctx, 142, 380, 142, 322, 6, '#3f8f4d');
  ellipse(ctx, 124, 352, 14, 6, '#57b368');
  const petal = altered ? '#9d4edd' : '#ff7eb6';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, 142 + Math.cos(a) * 17, 302 + Math.sin(a) * 17, 13, 9, petal);
  }
  circle(ctx, 142, 302, 10, '#ffd93c');
  for (const [fx, fy, c] of [[96, 330, '#ffd166'], [188, 340, '#ff9f43'], [70, 370, '#c77dff']]) {
    strokeLine(ctx, fx, fy + 34, fx, fy + 8, 4, '#3f8f4d');
    circle(ctx, fx, fy, 9, c);
    circle(ctx, fx, fy, 4, '#fff3e0');
  }
  rrect(ctx, 60, 380, 170, 12, 4, '#6e4a2a');

  // Pattern pot (pot-pattern).
  poly(ctx, [[214, 404], [270, 404], [262, 452], [222, 452]], '#c96f4a');
  if (altered) {
    ctx.strokeStyle = '#ffe8c8';
    ctx.lineWidth = 4;
    for (const y of [416, 428, 440]) { ctx.beginPath(); ctx.moveTo(218, y); ctx.lineTo(266, y); ctx.stroke(); }
  } else {
    for (const [dx, dy] of [[230, 418], [248, 424], [238, 438], [256, 416]]) circle(ctx, dx, dy, 4, '#ffe8c8');
  }
  rrect(ctx, 210, 396, 64, 12, 4, '#a85438');
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.42;
    ellipse(ctx, 242 + Math.cos(a) * 26, 388 + Math.sin(a) * 22, 15, 7, '#57b368');
  }

  // Fern pot (plant-moved).
  const fernX = altered ? 368 : 340;
  poly(ctx, [[fernX - 24, 392], [fernX + 24, 392], [fernX + 18, 428], [fernX - 18, 428]], '#7a5c3e');
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.36;
    ctx.strokeStyle = '#3f8f4d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fernX, 394);
    ctx.quadraticCurveTo(fernX + Math.cos(a) * 26, 394 + Math.sin(a) * 26, fernX + Math.cos(a) * 42, 394 + Math.sin(a) * 40 + 10);
    ctx.stroke();
  }

  // Big-leaf plant (leaf-size).
  rrect(ctx, 452, 330, 60, 44, 6, '#2d6a4f');
  const leafScale = altered ? 1.45 : 1;
  for (const [dx, dy, rot] of [[-26, -46, -0.5], [4, -62, 0.1], [32, -40, 0.55]]) {
    ctx.save();
    ctx.translate(482 + dx, 330 + dy);
    ctx.rotate(rot);
    ellipse(ctx, 0, 0, 26 * leafScale, 12 * leafScale, '#40916c');
    strokeLine(ctx, -24 * leafScale, 0, 24 * leafScale, 0, 2, '#2d6a4f');
    ctx.restore();
  }
  strokeLine(ctx, 482, 330, 482, 292, 6, '#2d6a4f');

  // Hose coil (hose-colour).
  ctx.strokeStyle = altered ? '#ffd93c' : '#40916c';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(182, 472, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(182, 472, 15, 0, Math.PI * 2); ctx.stroke();
  strokeLine(ctx, 206, 486, 238, 500, 7, altered ? '#ffd93c' : '#40916c');
  rrect(ctx, 236, 494, 12, 8, 2, '#5a6b7d');

  // Watering can (extra-can).
  if (altered) {
    rrect(ctx, 484, 440, 36, 26, 6, '#7ec8e3');
    poly(ctx, [[484, 448], [462, 458], [484, 462]], '#5aa8c7');
    ctx.strokeStyle = '#5aa8c7';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(502, 440, 12, Math.PI, 0); ctx.stroke();
  }

  // Shelf with small pots + hanging plant.
  rrect(ctx, 380, 190, 180, 10, 3, '#8a5a2b');
  for (let i = 0; i < 4; i++) {
    poly(ctx, [[396 + i * 42, 166], [420 + i * 42, 166], [416 + i * 42, 190], [400 + i * 42, 190]], ['#c96f4a', '#7a5c3e', '#b3543f', '#a9713f'][i]);
    circle(ctx, 408 + i * 42, 158, 10, '#57b368');
  }
  strokeLine(ctx, 60, 0, 60, 60, 3, '#6e4a2a');
  circle(ctx, 60, 74, 16, '#40916c');
  circle(ctx, 48, 88, 10, '#57b368');
  circle(ctx, 74, 88, 10, '#3f8f4d');
  drawPerson(ctx, 420, 500, 86, '#e8a13a');
}

// ---------- Level 4: Station Platform ----------

function drawStation(ctx, altered) {
  skyGradient(ctx, '#8fa8c8', '#d9c8a9', 260);
  // Station building.
  ctx.fillStyle = '#7a6a8a';
  ctx.fillRect(0, 30, 600, 190);
  ctx.fillStyle = '#5e5070';
  ctx.fillRect(0, 30, 600, 16);
  for (let i = 0; i < 7; i++) rrect(ctx, 30 + i * 82, 150, 34, 46, 4, '#e8dcc0');
  // platform-wording
  signBoard(ctx, 302, 56, 210, 40, altered ? 'PLATFORM 5' : 'PLATFORM 2', '#24405c', '#ffffff', 24);

  // Clock (clock-moved).
  circle(ctx, 302, 112, 30, '#24405c');
  circle(ctx, 302, 112, 25, '#fff6e8');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 302 + Math.cos(a) * 20, 112 + Math.sin(a) * 20, 1.8, '#24405c');
  }
  strokeLine(ctx, 302, 112, 302 + 12, 112 + 8, 4, '#24405c'); // hour hand ~4
  const minAngle = altered ? Math.PI * 0.9 : -Math.PI / 2;
  strokeLine(ctx, 302, 112, 302 + Math.cos(minAngle) * 19, 112 + Math.sin(minAngle) * 19, 3, '#e8503a');
  circle(ctx, 302, 112, 3, '#24405c');

  // Lamp (lamp-colour).
  strokeLine(ctx, 82, 190, 82, 300, 6, '#33304a');
  circle(ctx, 82, 152, 34, altered ? 'rgba(120,220,255,0.30)' : 'rgba(255,205,90,0.35)');
  circle(ctx, 82, 152, 13, altered ? '#aee9ff' : '#ffd93c');
  poly(ctx, [[64, 140], [100, 140], [82, 122]], '#33304a');

  // Train.
  rrect(ctx, 60, 232, 480, 118, 14, '#c8503f');
  rrect(ctx, 60, 232, 480, 22, 10, '#a83f30');
  // train-pattern: the middle carriage stripe turns chequered
  rrect(ctx, 60, 296, 480, 14, 3, '#ffd93c');
  if (altered) {
    for (let i = 0; i < 6; i++) rrect(ctx, 220 + i * 27, 296, 14, 14, 2, i % 2 ? '#ffd93c' : '#24405c');
  }
  // Windows (window-count: one lit window goes dark).
  for (let i = 0; i < 6; i++) {
    const wx = 92 + i * 66;
    const dark = altered && i === 1;
    rrect(ctx, wx, 262, 44, 28, 5, dark ? '#4a3a4a' : '#ffe8a8');
    if (!dark) circle(ctx, wx + 22, 278, 7, '#8a5a3a');
  }
  rrect(ctx, 470, 258, 44, 92, 6, '#a83f30');
  rrect(ctx, 478, 266, 28, 30, 4, '#ffe8a8');
  circle(ctx, 140, 362, 16, '#33304a');
  circle(ctx, 300, 362, 16, '#33304a');
  circle(ctx, 460, 362, 16, '#33304a');
  ctx.fillStyle = '#4a4258';
  ctx.fillRect(0, 378, 600, 10);

  // Hanging bench sign (bench-sign-moved).
  const benchSignX = altered ? 446 : 418;
  strokeLine(ctx, benchSignX - 16, 160, benchSignX - 16, 190, 3, '#33304a');
  strokeLine(ctx, benchSignX + 16, 160, benchSignX + 16, 190, 3, '#33304a');
  signBoard(ctx, benchSignX, 202, 64, 26, 'WAIT', '#ffd93c', '#5b3a22', 16);
  rrect(ctx, 380, 420, 130, 10, 3, '#8a5a2b');
  rrect(ctx, 392, 430, 8, 26, 2, '#6e4a2a');
  rrect(ctx, 490, 430, 8, 26, 2, '#6e4a2a');

  // Poster (poster-pattern).
  rrect(ctx, 492, 262, 60, 80, 4, '#fff6e8');
  ctx.strokeStyle = '#24405c';
  ctx.lineWidth = 3;
  ctx.strokeRect(496, 266, 52, 72);
  if (altered) {
    for (const [dx, dy] of [[508, 282], [528, 292], [512, 308], [532, 318], [520, 326]]) circle(ctx, dx, dy, 4, '#e8503a');
  } else {
    for (const [dx, dy] of [[508, 282], [528, 292], [512, 308], [532, 318]]) {
      poly(ctx, [[dx, dy - 7], [dx + 2, dy - 2], [dx + 7, dy - 2], [dx + 3, dy + 1], [dx + 4, dy + 6], [dx, dy + 3], [dx - 4, dy + 6], [dx - 3, dy + 1], [dx - 7, dy - 2], [dx - 2, dy - 2]], '#e8a13a');
    }
  }
  rrect(ctx, 500, 326, 44, 6, 2, '#24405c');

  // Platform floor.
  ctx.fillStyle = '#9a8fa8';
  ctx.fillRect(0, 388, 600, 144);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 600; x += 50) { ctx.beginPath(); ctx.moveTo(x, 388); ctx.lineTo(x - 16, 532); ctx.stroke(); }
  rrect(ctx, 0, 392, 600, 8, 2, '#ffd93c');

  // Suitcase (case-vanished).
  if (!altered) {
    rrect(ctx, 126, 414, 52, 36, 6, '#8a5a2b');
    rrect(ctx, 126, 428, 52, 6, 2, '#6e4a2a');
    ctx.strokeStyle = '#5b3a22';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(152, 414, 12, Math.PI, 0); ctx.stroke();
    rrect(ctx, 134, 420, 12, 10, 2, '#ffd93c');
  }

  // Pigeons (extra-pigeon).
  const pigeon = (x, y) => {
    ellipse(ctx, x, y, 13, 8, '#8fa3b8');
    circle(ctx, x + 11, y - 6, 5, '#6b8299');
    poly(ctx, [[x + 15, y - 6], [x + 21, y - 4], [x + 15, y - 3]], '#e8a13a');
    poly(ctx, [[x - 12, y - 2], [x - 22, y - 6], [x - 20, y + 2]], '#6b8299');
    circle(ctx, x + 12, y - 7, 1.4, '#1c2430');
  };
  pigeon(300, 486);
  pigeon(340, 500);
  if (altered) pigeon(502, 472);

  drawPerson(ctx, 220, 496, 96, '#3a6fd8');
  drawPerson(ctx, 580, 500, 88, '#c8503f');
  rrect(ctx, 232, 462, 16, 22, 4, altered ? '#ff7eb6' : '#ffd93c'); // bag-colour
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(240, 462, 6, Math.PI, 0); ctx.stroke();
}

// ---------- Level 5: Festival Square ----------

function drawFestival(ctx, altered) {
  skyGradient(ctx, '#5b3a8a', '#e86a92', 340);
  drawStars(ctx, 41, 30, 'rgba(255,255,255,0.6)');
  if (!altered) { // moon-vanished
    circle(ctx, 70, 52, 15, '#f7ead0');
    circle(ctx, 64, 47, 12, '#6b448f');
  }

  // Bunting strings (flag-colour).
  const bunting = (y0, sag, seed) => {
    ctx.strokeStyle = 'rgba(30,18,40,0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.quadraticCurveTo(300, y0 + sag, 600, y0 - 8);
    ctx.stroke();
    const colours = ['#ff7eb6', '#ffd93c', '#54d8ff', '#7ed491', '#ff9f43'];
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const x = 600 * t;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag) + t * t * (y0 - 8);
      let c = colours[(i + seed) % colours.length];
      if (altered && y0 === 40 && i === 3) c = '#ffd93c'; // flag-colour at ~(152,82)
      if (!altered && y0 === 40 && i === 3) c = '#ff7eb6';
      poly(ctx, [[x - 10, y], [x + 10, y], [x, y + 20]], c);
    }
  };
  bunting(40, 70, 0);
  bunting(96, 54, 2);

  // Star ornament (star-size) hanging near the sign.
  strokeLine(ctx, 352, 20, 352, 46, 2.5, '#3a2b20');
  const starR = altered ? 11 : 19;
  const starPoints = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? starR * 0.45 : starR;
    starPoints.push([352 + Math.cos(a) * rr, 62 + Math.sin(a) * rr]);
  }
  poly(ctx, starPoints, '#ffd93c');
  circle(ctx, 352, 62, starR * 1.8, 'rgba(255,217,61,0.15)');

  // fair-wording
  signBoard(ctx, 302, 92, 120, 40, altered ? 'FARE' : 'FAIR', '#ffd93c', '#7a2e5e', 28);
  strokeLine(ctx, 252, 70, 252, 116, 4, '#5b3a22');
  strokeLine(ctx, 352, 70, 352, 116, 4, '#5b3a22');

  // Kite (kite-moved).
  const kiteX = altered ? 264 : 240;
  poly(ctx, [[kiteX, 118], [kiteX + 16, 142], [kiteX, 166], [kiteX - 16, 142]], '#54d8ff');
  poly(ctx, [[kiteX, 118], [kiteX + 16, 142], [kiteX, 142]], '#ff7eb6');
  ctx.strokeStyle = '#fff6e8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(kiteX, 166);
  ctx.quadraticCurveTo(kiteX + 14, 186, kiteX - 4, 204);
  ctx.stroke();

  // Ferris wheel (cabin-colour).
  const wx = 432;
  const wy = 222;
  ctx.strokeStyle = '#3a2b4a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(wx, wy, 86, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    strokeLine(ctx, wx, wy, wx + Math.cos(a) * 86, wy + Math.sin(a) * 86, 3, '#3a2b4a');
  }
  strokeLine(ctx, wx, wy, wx - 44, 380, 6, '#3a2b4a');
  strokeLine(ctx, wx, wy, wx + 44, 380, 6, '#3a2b4a');
  const cabinColours = ['#ff7eb6', '#ffd93c', '#54d8ff', '#7ed491', '#ff9f43', '#c77dff', '#ff6b6b', '#4ecdc4'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const cx = wx + Math.cos(a) * 86;
    const cy = wy + Math.sin(a) * 86;
    let c = cabinColours[i];
    if (i === 2) c = altered ? '#54d8ff' : '#e8503a'; // cabin-colour: lower-left cabin at (407,307)
    rrect(ctx, cx - 12, cy - 4, 24, 18, 5, c);
    rrect(ctx, cx - 12, cy - 4, 24, 6, 3, 'rgba(255,255,255,0.5)');
  }
  circle(ctx, wx, wy, 10, '#ffd93c');

  // Balloons (balloon-vanished).
  const balloon = (x, y, c) => {
    ellipse(ctx, x, y, 15, 19, c);
    poly(ctx, [[x - 3, y + 18], [x + 3, y + 18], [x, y + 24]], c);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.quadraticCurveTo(x + 6, y + 40, x - 2, y + 56); ctx.stroke();
    ellipse(ctx, x - 5, y - 7, 4, 7, 'rgba(255,255,255,0.45)');
  };
  balloon(452, 108, '#54d8ff');
  if (!altered) balloon(482, 122, '#ff6b6b');
  balloon(512, 104, '#ffd93c');
  drawPerson(ctx, 486, 240, 70, '#7a2e5e');

  // Carousel (canopy-colour + saddle-pattern).
  poly(ctx, [[92, 300], [312, 300], [202, 238]], altered ? '#3aa79e' : '#c8507a');
  poly(ctx, [[150, 268], [254, 268], [202, 238]], '#ffd93c');
  strokeLine(ctx, 202, 300, 202, 430, 7, '#5b3a22');
  rrect(ctx, 96, 424, 212, 12, 4, '#8a5a2b');
  // Horse with saddle.
  ellipse(ctx, 202, 372, 38, 20, '#f4f1e8');
  poly(ctx, [[232, 360], [252, 336], [262, 344], [244, 368]], '#f4f1e8');
  circle(ctx, 256, 340, 9, '#f4f1e8');
  poly(ctx, [[250, 334], [252, 326], [257, 333]], '#f4f1e8');
  for (const dx of [-26, -10, 14, 28]) rrect(ctx, 202 + dx, 388, 7, 30, 3, '#e8e0d0');
  ctx.strokeStyle = '#c8507a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(168, 364); ctx.quadraticCurveTo(152, 380, 158, 398); ctx.stroke();
  rrect(ctx, 186, 352, 34, 20, 4, '#c8507a');
  if (altered) {
    for (const [dx, dy] of [[194, 360], [206, 366], [214, 358]]) circle(ctx, dx, dy, 3, '#ffffff');
  } else {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    for (const dx of [192, 202, 212]) { ctx.beginPath(); ctx.moveTo(dx, 354); ctx.lineTo(dx, 370); ctx.stroke(); }
  }
  // Second small horse.
  ellipse(ctx, 118, 388, 24, 13, '#ffd9a0');
  circle(ctx, 138, 376, 7, '#ffd9a0');
  rrect(ctx, 108, 378, 20, 12, 3, '#3a6fd8');

  // Lantern pole (lantern-count).
  strokeLine(ctx, 542, 210, 542, 440, 6, '#3a2b4a');
  const poleLanterns = altered ? 5 : 4;
  for (let i = 0; i < poleLanterns; i++) {
    drawLantern(ctx, 542, 218 + i * 35, 13, ['#ff6b6b', '#ffd93c', '#54d8ff', '#7ed491', '#ff9f43'][i], false);
  }

  // Ground + fountain (fountain-colour).
  ctx.fillStyle = '#4a2f5e';
  ctx.fillRect(0, 380, 600, 152);
  ellipse(ctx, 302, 492, 96, 22, '#6b4a8a');
  ellipse(ctx, 302, 486, 84, 17, altered ? '#2ec4b6' : '#54a8e8');
  rrect(ctx, 294, 448, 16, 34, 4, '#8a7aa8');
  circle(ctx, 302, 444, 9, '#a89ac0');
  ctx.strokeStyle = altered ? 'rgba(46,196,182,0.8)' : 'rgba(120,200,255,0.85)';
  ctx.lineWidth = 3.5;
  for (const dx of [-30, -12, 12, 30]) {
    ctx.beginPath();
    ctx.moveTo(302, 446);
    ctx.quadraticCurveTo(302 + dx, 452, 302 + dx * 1.9, 482);
    ctx.stroke();
  }

  // Drums (extra-drum).
  const drum = (x, y, c) => {
    rrect(ctx, x - 20, y - 14, 40, 30, 5, c);
    ellipse(ctx, x, y - 14, 20, 7, '#fff6e8');
    ctx.strokeStyle = '#5b3a22';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x - 18, y - 8); ctx.lineTo(x, y + 8); ctx.lineTo(x + 18, y - 8); ctx.stroke();
  };
  drum(76, 452, '#c8503f');
  if (altered) drum(122, 452, '#3a6fd8');

  // Confetti + crowd.
  const confetti = makeRng(55);
  const confettiColours = ['#ff7eb6', '#ffd93c', '#54d8ff', '#7ed491'];
  for (let i = 0; i < 26; i++) {
    rrect(ctx, rngRange(confetti, 10, 580), rngRange(confetti, 150, 360), 6, 3, 1, confettiColours[i % 4]);
  }
  drawPerson(ctx, 180, 512, 78, '#3f7d6b');
  drawPerson(ctx, 430, 514, 84, '#e8a13a');
  drawPerson(ctx, 540, 510, 76, '#3a6fd8');
}

// ---------- entry point ----------

const SCENE_PAINTERS = [drawNightMarket, drawHarborDawn, drawGreenhouse, drawStation, drawFestival];

export function drawScene(ctx, levelIndex, altered) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 600, 532);
  ctx.clip();
  SCENE_PAINTERS[levelIndex](ctx, altered);
  ctx.restore();
}

export function paintPanelCanvas(levelIndex, altered) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1064;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  drawScene(ctx, levelIndex, altered);
  return canvas;
}
