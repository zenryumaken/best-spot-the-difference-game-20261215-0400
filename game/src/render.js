// render.js — the museum hall, framed paintings, case file, archive map, reveal.
// Reads state only; registers clickable buttons for input.js each frame.
import { VIEW, PANEL, FILE_BOX, CASES, RULES, PALETTE as P } from './config.js';
import { comboMultiplier } from './state.js';
import { renderPanel } from './scenes.js';

const SERIF = 'Georgia, "Times New Roman", serif';
function text(g, str, x, y, size, color, align = 'left', weight = 'bold') {
  g.font = weight + ' ' + size + 'px ' + SERIF;
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(str, x, y);
}
function rr(g, x, y, w, h, r, fill, stroke) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
}
function wrap(g, str, maxW, size) {
  g.font = 'bold ' + size + 'px ' + SERIF;
  const words = str.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w;
    if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines;
}
function waxSeal(g, x, y, r, letter, dim = false) {
  g.save(); g.translate(x, y);
  g.fillStyle = dim ? 'rgba(120,60,60,0.35)' : P.wax;
  g.beginPath();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, rad = r * (i % 2 ? 0.88 : 1);
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fill();
  g.strokeStyle = dim ? 'rgba(200,150,150,0.4)' : P.waxBright; g.lineWidth = 2;
  g.beginPath(); g.arc(0, 0, r * 0.72, 0, 6.2832); g.stroke();
  if (letter) text(g, letter, 0, 1, r * 0.95, dim ? 'rgba(230,200,200,0.5)' : '#f6d9c8', 'center');
  g.restore();
}
function star(g, x, y, r, filled) {
  g.fillStyle = filled ? P.gold : 'rgba(200,190,160,0.28)';
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fill();
  if (filled) { g.strokeStyle = '#a87a1e'; g.lineWidth = 1.6; g.stroke(); }
}
function button(game, g, x, y, w, h, label, action, hot = false) {
  const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
  rr(g, x, y, w, h, 8, hot || hover ? '#8a6a24' : '#17363d', P.brass);
  text(g, label, x + w / 2, y + h / 2 + 1, Math.min(21, h * 0.46), hot || hover ? '#fff3d0' : P.cream, 'center');
  game.buttons.push({ x, y, w, h, action });
}
function hallBackground(g, game, lights = true) {
  const gr = g.createLinearGradient(0, 0, 0, VIEW.h);
  gr.addColorStop(0, '#12333a'); gr.addColorStop(0.75, P.hall); gr.addColorStop(1, P.hallDeep);
  g.fillStyle = gr; g.fillRect(0, 0, VIEW.w, VIEW.h);
  g.strokeStyle = 'rgba(201,162,75,0.13)'; g.lineWidth = 2;
  for (let x = 40; x < VIEW.w; x += 160) g.strokeRect(x, 18, 128, VIEW.h - 120);
  g.fillStyle = '#0a1c20'; g.fillRect(0, VIEW.h - 74, VIEW.w, 74);
  g.strokeStyle = 'rgba(201,162,75,0.25)';
  for (let x = -200; x < VIEW.w + 200; x += 90) { g.beginPath(); g.moveTo(x, VIEW.h); g.lineTo(x + 130, VIEW.h - 74); g.stroke(); }
  // picture-light cones over the two frames
  if (!lights) return;
  for (const cx of [PANEL.leftX + 230, PANEL.rightX + 230]) {
    const cone = g.createLinearGradient(0, 84, 0, PANEL.y + PANEL.size);
    cone.addColorStop(0, 'rgba(255,226,160,0.20)'); cone.addColorStop(1, 'rgba(255,226,160,0.015)');
    g.fillStyle = cone; g.beginPath();
    g.moveTo(cx - 60, 88); g.lineTo(cx + 60, 88);
    g.lineTo(cx + 248, PANEL.y + PANEL.size); g.lineTo(cx - 248, PANEL.y + PANEL.size);
    g.closePath(); g.fill();
    rr(g, cx - 66, 78, 132, 12, 6, '#8a6a24', P.brassBright);
  }
}
function framedPanel(game, g, x, art, label, sub) {
  rr(g, x - 11, PANEL.y - 11, PANEL.size + 22, PANEL.size + 22, 6, '#5a4318');
  rr(g, x - 7, PANEL.y - 7, PANEL.size + 14, PANEL.size + 14, 4, null, P.brassBright);
  g.drawImage(art, x, PANEL.y, PANEL.size, PANEL.size);
  g.strokeStyle = 'rgba(20,12,4,0.65)'; g.lineWidth = 2; g.strokeRect(x, PANEL.y, PANEL.size, PANEL.size);
  // brass plaque under the frame
  rr(g, x + 88, PANEL.y + PANEL.size + 18, 284, 30, 5, '#8a6a24', P.brassBright);
  text(g, label, x + 230, PANEL.y + PANEL.size + 34, 18, '#2a1e08', 'center');
  if (sub) text(g, sub, x + 230, PANEL.y + PANEL.size + 62, 14, P.muted, 'center', 'normal');
}
function markerRing(g, x, y, num, pulse) {
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 6;
  g.strokeStyle = P.gold; g.lineWidth = 7.5;
  g.beginPath(); g.arc(x, y, 33 + pulse, 0, 6.2832); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.8;
  g.beginPath(); g.arc(x, y, 38 + pulse, 0, 6.2832); g.stroke();
  g.restore();
  g.fillStyle = P.wax; g.beginPath(); g.arc(x + 26, y - 26, 13, 0, 6.2832); g.fill();
  g.strokeStyle = P.gold; g.lineWidth = 2; g.stroke();
  text(g, String(num), x + 26, y - 25, 15, '#fff3d0', 'center');
}
function inkBlot(g, x, y, age) {
  const a = age < 1.4 ? 0.92 : 0.45;
  g.fillStyle = 'rgba(163,31,36,' + a + ')';
  g.beginPath(); g.arc(x, y, 13, 0, 6.2832); g.fill();
  for (const [dx, dy, r] of [[-16, 6, 5], [15, -9, 4.4], [9, 14, 3.6], [-8, -14, 3.2], [20, 8, 2.8]]) {
    g.beginPath(); g.arc(x + dx, y + dy, r, 0, 6.2832); g.fill(); }
  g.strokeStyle = 'rgba(255,240,220,' + a + ')'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - 7, y - 7); g.lineTo(x + 7, y + 7);
  g.moveTo(x + 7, y - 7); g.lineTo(x - 7, y + 7); g.stroke();
}
function caseFile(game, g) {
  const run = game.run, b = FILE_BOX;
  rr(g, b.x, b.y, b.w, b.h, 8, P.paper, '#a8894e');
  rr(g, b.x + 8, b.y + 8, b.w - 16, b.h - 16, 6, null, 'rgba(138,106,36,0.5)');
  text(g, 'CASE FILE', b.x + b.w / 2, b.y + 30, 25, P.ink, 'center');
  text(g, 'Case ' + run.caseDef.no + ' · ' + run.caseDef.title, b.x + b.w / 2, b.y + 56, 15.5, '#6b5636', 'center', 'normal');
  g.strokeStyle = '#a8894e'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(b.x + 22, b.y + 72); g.lineTo(b.x + b.w - 22, b.y + 72); g.stroke();
  const n = run.diffs.length, rowH = Math.min(50, (b.h - 92) / n);
  const fs = n <= 7 ? 19.5 : n <= 9 ? 18.5 : 17;
  run.diffs.forEach((d, i) => {
    const y = b.y + 84 + i * rowH;
    if (d.found) {
      g.fillStyle = P.wax; g.beginPath(); g.arc(b.x + 30, y + rowH / 2 - 4, 12, 0, 6.2832); g.fill();
      text(g, String(i + 1), b.x + 30, y + rowH / 2 - 3, 14, '#fff3d0', 'center');
      const lines = wrap(g, d.name, b.w - 72, fs).slice(0, 2);
      lines.forEach((ln, li) => text(g, ln, b.x + 52, y + rowH / 2 - 4 + (li - (lines.length - 1) / 2) * (fs + 2.5), fs, P.ink));
    } else {
      g.strokeStyle = 'rgba(107,86,54,0.55)'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(b.x + 30, y + rowH / 2 - 4, 12, 0, 6.2832); g.stroke();
      text(g, '?', b.x + 30, y + rowH / 2 - 3, 15, '#8a744a', 'center');
      text(g, '??? — still hidden', b.x + 52, y + rowH / 2 - 4, fs, '#8a744a', 'left', 'normal');
    }
  });
}
function topBar(game, g) {
  const run = game.run;
  text(g, 'THE TWIN ARCHIVE', 24, 30, 21, P.brassBright);
  text(g, 'Case ' + run.caseDef.no + ' — ' + run.caseDef.title, 24, 58, 19, P.cream, 'left', 'normal');
  const found = game.foundCount(), total = run.diffs.length, remain = total - found;
  rr(g, 372, 8, 536, 64, 12, '#0a1c20', P.brass);
  text(g, 'FOUND ' + found + '/' + total, 500, 41, 37, P.cream, 'center');
  text(g, '•', 640, 41, 34, P.brassBright, 'center');
  text(g, remain + ' REMAIN', 782, 41, 42, remain <= 2 ? '#ff9a8a' : P.gold, 'center');
  text(g, 'SCORE ' + run.score, 1256, 30, 27, P.cream, 'right');
  const mult = comboMultiplier(run.streak);
  if (run.streak >= 2) text(g, 'COMBO ×' + mult + '  streak ' + run.streak, 1256, 60, 20, P.gold, 'right');
  else text(g, 'find in a row to raise the combo', 1256, 60, 14.5, P.muted, 'right', 'normal');
  // museum clock bar
  const frac = Math.max(0, run.timeLeft / run.caseDef.seconds);
  rr(g, 20, 84, 1240, 20, 9, '#0a1c20', 'rgba(201,162,75,0.6)');
  const danger = run.timeLeft < 30;
  const pulse = danger && !game.frozen ? 0.65 + 0.35 * Math.sin(game.clock * 7) : 1;
  g.save(); g.globalAlpha = pulse;
  rr(g, 22, 86, Math.max(0, 1236 * frac), 16, 8, danger ? '#c93a3a' : '#c9a24b');
  g.restore();
  const mm = Math.floor(run.timeLeft / 60), ss = Math.floor(run.timeLeft % 60);
  text(g, 'MUSEUM CLOCK  ' + mm + ':' + String(ss).padStart(2, '0'), 640, 95, 16.5, '#fff3d0', 'center');
}
function bottomBar(game, g) {
  const run = game.run, y = 662;
  text(g, 'STRIKES', 24, y - 24, 14, P.muted);
  for (let i = 0; i < RULES.maxStrikes; i++) waxSeal(g, 44 + i * 44, y + 12, 18, '✕', i >= run.strikes);
  text(g, 'LANTERNS', 196, y - 24, 14, P.muted);
  for (let i = 0; i < run.caseDef.hints; i++) {
    const x = 220 + i * 40, lit = i < run.hintsLeft;
    if (lit) { const gr = g.createRadialGradient(x, y + 12, 0, x, y + 12, 26);
      gr.addColorStop(0, 'rgba(255,214,140,0.8)'); gr.addColorStop(1, 'rgba(255,214,140,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y + 12, 26, 0, 6.2832); g.fill(); }
    rr(g, x - 10, y - 2, 20, 28, 5, lit ? '#ffd98a' : 'rgba(120,130,130,0.35)', P.brass);
    text(g, 'H', x, y + 13, 14, '#5a4318', 'center');
  }
  if (game.message && game.clock < game.messageUntil)
    text(g, game.message, 640, y + 14, 21, P.cream, 'center');
  else
    text(g, 'Click a lie in either painting · H lantern hint · M magnifier · arrows + Enter mark · Esc pause',
      640, y + 14, 16, P.muted, 'center', 'normal');
  button(game, g, 972, y - 26, 92, 40, 'HINT (H)', 'hint');
  button(game, g, 1072, y - 26, 92, 40, game.magnifier ? 'LENS ON' : 'LENS (M)', 'magnifier', game.magnifier);
  button(game, g, 1172, y - 26, 88, 40, 'PAUSE', 'pause');
}
function hintGlowOverlay(game, g) {
  const run = game.run;
  if (!run.hintGlow || game.clock > run.hintGlow.until) return;
  const { qx, qy } = run.hintGlow;
  const a = 0.35 + 0.2 * Math.sin(game.clock * 6);
  for (const px of [PANEL.leftX, PANEL.rightX]) {
    const x = px + qx * 230, y = PANEL.y + qy * 230;
    const gr = g.createRadialGradient(x + 115, y + 115, 10, x + 115, y + 115, 190);
    gr.addColorStop(0, 'rgba(255,214,110,' + a + ')'); gr.addColorStop(1, 'rgba(255,214,110,0)');
    g.fillStyle = gr; g.fillRect(x, y, 230, 230);
    g.strokeStyle = 'rgba(255,215,94,0.9)'; g.lineWidth = 3.4; g.setLineDash([12, 8]);
    g.strokeRect(x + 3, y + 3, 224, 224); g.setLineDash([]);
  }
}
function magnifierLens(game, g) {
  if (!game.magnifier || !game.run) return;
  const { x: mx, y: my } = game.mouse;
  for (const [px, art] of [[PANEL.leftX, game.run.originalArt], [PANEL.rightX, game.run.twinArt]]) {
    if (mx < px || mx > px + PANEL.size || my < PANEL.y || my > PANEL.y + PANEL.size) continue;
    const lx = mx - px, ly = my - PANEL.y, R = 62, zoom = 2.1;
    g.save();
    g.beginPath(); g.arc(mx, my, R, 0, 6.2832); g.clip();
    const src = (R * 2 / zoom) * 2; // art is stored at 2x
    g.drawImage(art, lx * 2 - src / 2, ly * 2 - src / 2, src, src, mx - R, my - R, R * 2, R * 2);
    g.restore();
    g.strokeStyle = P.brassBright; g.lineWidth = 7;
    g.beginPath(); g.arc(mx, my, R, 0, 6.2832); g.stroke();
    g.strokeStyle = '#5a4318'; g.lineWidth = 2.4;
    g.beginPath(); g.arc(mx, my, R + 5, 0, 6.2832); g.stroke();
    g.strokeStyle = '#8a6a24'; g.lineWidth = 13; g.lineCap = 'round';
    g.beginPath(); g.moveTo(mx + R * 0.72, my + R * 0.72); g.lineTo(mx + R * 1.28, my + R * 1.28); g.stroke();
    g.strokeStyle = 'rgba(255,215,94,0.9)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(mx - 13, my); g.lineTo(mx + 13, my);
    g.moveTo(mx, my - 13); g.lineTo(mx, my + 13); g.stroke();
    return;
  }
}
function keyboardCursor(game, g) {
  if (!game.cursor.active || game.screen !== 'play') return;
  const px = game.cursor.panel === 0 ? PANEL.leftX : PANEL.rightX;
  const x = px + game.cursor.x, y = PANEL.y + game.cursor.y;
  g.strokeStyle = P.gold; g.lineWidth = 3;
  g.beginPath(); g.arc(x, y, 24, 0, 6.2832); g.stroke();
  g.beginPath();
  g.moveTo(x - 34, y); g.lineTo(x - 12, y); g.moveTo(x + 12, y); g.lineTo(x + 34, y);
  g.moveTo(x, y - 34); g.lineTo(x, y - 12); g.moveTo(x, y + 12); g.lineTo(x, y + 34);
  g.stroke();
}

function drawPlay(game, g) {
  const run = game.run;
  hallBackground(g, game);
  topBar(game, g);
  framedPanel(game, g, PANEL.leftX, run.originalArt, 'THE ORIGINAL');
  framedPanel(game, g, PANEL.rightX, run.twinArt, 'THE TWIN — ONE IS LYING');
  hintGlowOverlay(game, g);
  run.diffs.forEach((d, i) => {
    if (!d.found) return;
    const age = game.clock - d.foundAt;
    const pulse = age < 0.45 ? Math.sin(age / 0.45 * Math.PI) * 9 : 0;
    markerRing(g, PANEL.leftX + d.x, PANEL.y + d.y, i + 1, pulse);
    markerRing(g, PANEL.rightX + d.x, PANEL.y + d.y, i + 1, pulse);
  });
  for (const b of run.blots)
    inkBlot(g, (b.panel === 0 ? PANEL.leftX : PANEL.rightX) + b.x, PANEL.y + b.y, game.clock - b.at);
  caseFile(game, g);
  if (game.screen === 'play' || game.screen === 'paused') bottomBar(game, g);
  keyboardCursor(game, g);
  magnifierLens(game, g);
}
function stampReveal(game, g) {
  const run = game.run;
  const t = Math.min(1, (game.clock - run.revealAt) / 0.5);
  const scale = 2.4 - 1.4 * (1 - Math.pow(1 - t, 3)); // slams down to 1
  // twin dims and cracks
  g.fillStyle = 'rgba(8,10,18,0.42)';
  g.fillRect(PANEL.rightX, PANEL.y, PANEL.size, PANEL.size);
  g.strokeStyle = 'rgba(240,235,220,0.75)'; g.lineWidth = 2;
  const cracks = [[726, 346, 640, 250], [726, 346, 820, 260], [726, 346, 660, 470],
    [726, 346, 830, 450], [726, 346, 726, 200], [640, 250, 580, 300], [820, 260, 900, 300]];
  for (const [x1, y1, x2, y2] of cracks) { g.beginPath(); g.moveTo(x1, y1);
    g.lineTo((x1 + x2) / 2 + 14, (y1 + y2) / 2 - 10); g.lineTo(x2, y2); g.stroke(); }
  g.save();
  g.translate(PANEL.rightX + 230, PANEL.y + 222); g.rotate(-0.16); g.scale(scale, scale);
  g.globalAlpha = 0.94;
  g.strokeStyle = P.waxBright; g.lineWidth = 7;
  g.beginPath(); g.arc(0, 0, 148, 0, 6.2832); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 132, 0, 6.2832); g.stroke();
  text(g, 'CASE', 0, -44, 54, P.waxBright, 'center');
  text(g, 'CLOSED', 0, 16, 62, P.waxBright, 'center');
  text(g, '★ ★ ★', 0, 66, 26, P.waxBright, 'center');
  text(g, 'THE TWIN ARCHIVE', 0, 98, 17, P.waxBright, 'center');
  g.restore();
  // verdict strip
  rr(g, 250, 600, 780, 104, 12, 'rgba(8,22,26,0.94)', P.brass);
  for (let i = 0; i < 3; i++) star(g, 316 + i * 50, 652, 22, i < run.stars);
  text(g, 'Every lie named. Score ' + run.score,
    625, 632, 23, P.cream, 'center');
  text(g, '+' + run.timeBonus + ' time · strikes ' + run.strikes +
    ' · lanterns ' + run.hintsUsed + ' · streak ' + run.bestStreak,
    625, 664, 16, P.muted, 'center', 'normal');
  const last = run.index >= CASES.length - 1;
  button(game, g, 828, 622, 176, 52, last ? 'THE VERDICT' : 'NEXT CASE ▸', 'next', true);
}
function drawEscaped(game, g) {
  const run = game.run;
  g.fillStyle = 'rgba(8,10,18,0.55)';
  g.fillRect(PANEL.rightX, PANEL.y, PANEL.size, PANEL.size);
  waxSeal(g, PANEL.rightX + 230, PANEL.y + 222, 86, '?');
  rr(g, 290, 252, 700, 236, 14, 'rgba(10,24,28,0.96)', P.brass);
  text(g, 'THE TWIN ESCAPES AT DAWN', 640, 306, 40, '#ff9a8a', 'center');
  text(g, run.failReason, 640, 348, 21, P.cream, 'center', 'normal');
  text(g, 'You named ' + game.foundCount() + ' of ' + run.diffs.length + ' lies. The case file stays open.',
    640, 384, 20, P.muted, 'center', 'normal');
  button(game, g, 428, 412, 190, 54, 'TRY AGAIN (R)', 'retry', true);
  button(game, g, 642, 412, 190, 54, 'ARCHIVE', 'archive');
}
function drawPaused(game, g) {
  g.fillStyle = 'rgba(6,14,16,0.78)'; g.fillRect(0, 0, VIEW.w, VIEW.h);
  rr(g, 440, 212, 400, 330, 14, '#0e2a30', P.brass);
  text(g, 'THE HALL HOLDS ITS BREATH', 640, 282, 27, P.cream, 'center');
  text(g, 'The museum clock is stopped.', 640, 318, 18, P.muted, 'center', 'normal');
  button(game, g, 540, 344, 200, 50, 'RESUME (Esc)', 'resume', true);
  button(game, g, 540, 406, 200, 50, 'RESTART CASE (R)', 'retry');
  button(game, g, 540, 468, 200, 50, 'ARCHIVE', 'archive');
}
const thumbCache = {};
function caseThumb(caseId) {
  if (!thumbCache[caseId]) thumbCache[caseId] = renderPanel(caseId, []);
  return thumbCache[caseId];
}
function drawArchive(game, g) {
  hallBackground(g, game, false);
  text(g, 'THE TWIN ARCHIVE', 640, 58, 58, P.brassBright, 'center');
  text(g, 'Every painting in this museum has a lying twin. You are the night archivist.',
    640, 102, 21, P.cream, 'center', 'normal');
  text(g, 'Find every difference before the museum clock strikes dawn. Each lie has a name.',
    640, 130, 18, P.muted, 'center', 'normal');
  const totalStars = game.stars.reduce((a, b) => a + b, 0);
  text(g, '6 CASES · 57 NAMED LIES · ★ ' + totalStars + ' / ' + CASES.length * 3 + '    SCORE ' + game.totalScore, 640, 162, 22, P.gold, 'center');
  CASES.forEach((c, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 56 + col * 404, y = 190 + row * 224, w = 368, h = 196;
    const open = i < game.unlocked;
    rr(g, x, y, w, h, 10, open ? P.paper : '#24343a', open ? '#a8894e' : 'rgba(201,162,75,0.4)');
    // framed thumbnail of the painting itself, so all six scenes show at a glance
    g.save();
    rr(g, x + w - 132, y + 40, 112, 112, 4, '#5a4318', P.brassBright);
    g.beginPath(); g.roundRect(x + w - 128, y + 44, 104, 104, 3); g.clip();
    g.drawImage(caseThumb(c.id), x + w - 128, y + 44, 104, 104);
    if (!open) { g.fillStyle = 'rgba(10,20,24,0.55)'; g.fillRect(x + w - 128, y + 44, 104, 104); }
    g.restore();
    if (open) {
      text(g, 'CASE ' + c.no, x + 24, y + 32, 17, '#8a6a24');
      let ts = 27; g.font = 'bold ' + ts + 'px ' + SERIF;
      while (g.measureText(c.title).width > w - 172 && ts > 17) { ts--; g.font = 'bold ' + ts + 'px ' + SERIF; }
      text(g, c.title, x + 24, y + 64, ts, P.ink);
      wrap(g, c.tagline, w - 176, 16).slice(0, 3).forEach((ln, li) =>
        text(g, ln, x + 24, y + 96 + li * 21, 16, '#5a4a30', 'left', 'normal'));
      text(g, c.diffs + ' lies · ' + Math.floor(c.seconds / 60) + ':' + String(c.seconds % 60).padStart(2, '0') +
        ' · ' + c.hints + ' lanterns', x + 24, y + 146, 17, P.ink);
      for (let s = 0; s < 3; s++) star(g, x + 40 + s * 36, y + 174, 14, s < game.stars[i]);
      if (game.best[i]) text(g, 'best ' + game.best[i], x + w - 24, y + 174, 16, '#6b5636', 'right', 'normal');
      for (let p = 0; p < 6; p++) { g.fillStyle = p <= i ? P.wax : 'rgba(107,86,54,0.3)';
        g.beginPath(); g.arc(x + w - 128 + p * 18, y + 32, 6, 0, 6.2832); g.fill(); }
      game.buttons.push({ x, y, w, h, action: 'case:' + i });
    } else {
      text(g, 'CASE ' + c.no, x + 24, y + 32, 17, P.muted);
      let ts2 = 27; g.font = 'bold ' + ts2 + 'px ' + SERIF;
      while (g.measureText(c.title).width > w - 172 && ts2 > 17) { ts2--; g.font = 'bold ' + ts2 + 'px ' + SERIF; }
      text(g, c.title, x + 24, y + 64, ts2, 'rgba(243,231,200,0.45)');
      text(g, c.diffs + ' lies · sealed for now', x + 24, y + 104, 16, P.muted, 'left', 'normal');
      waxSeal(g, x + w - 76, y + 96, 34, '✕');
      text(g, 'SEALED', x + w - 76, y + 172, 15, P.muted, 'center');
    }
  });
  text(g, 'Mouse or keyboard: click / arrows + Enter to mark · H lantern hint · M magnifier · Esc pause · R restart',
    640, 690, 17, P.muted, 'center', 'normal');
}
function drawCampaign(game, g) {
  hallBackground(g, game, false);
  waxSeal(g, 640, 128, 62, '★');
  text(g, 'THE ARCHIVE IS TRUE AGAIN', 640, 232, 50, P.brassBright, 'center');
  text(g, 'Six twins unmasked. Every lie in the museum now has a name in the case files.',
    640, 276, 20, P.cream, 'center', 'normal');
  CASES.forEach((c, i) => {
    const y = 330 + i * 44;
    text(g, 'Case ' + c.no + ' — ' + c.title, 380, y, 21, P.cream);
    for (let s = 0; s < 3; s++) star(g, 760 + s * 36, y, 14, s < game.stars[i]);
    text(g, String(game.best[i]), 900, y, 21, P.gold, 'right');
  });
  const totalStars = game.stars.reduce((a, b) => a + b, 0);
  text(g, 'TOTAL  ★ ' + totalStars + ' / 18    SCORE ' + game.totalScore, 640, 614, 28, P.gold, 'center');
  button(game, g, 540, 640, 200, 52, 'THE ARCHIVE', 'archive', true);
}
export function render(game, g) {
  game.buttons = [];
  if (game.screen === 'archive') { drawArchive(game, g); return; }
  if (game.screen === 'campaign') { drawCampaign(game, g); return; }
  drawPlay(game, g);
  if (game.screen === 'reveal') stampReveal(game, g);
  else if (game.screen === 'escaped') drawEscaped(game, g);
  else if (game.screen === 'paused') drawPaused(game, g);
}
