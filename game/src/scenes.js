// scenes.js — twelve procedural paintings. Each painter draws BOTH panels:
// the original with an empty forgery set, the twin with its differences applied by id.
// Deterministic: every painter seeds its own RNG, so the pair matches except for the lies.
import { mulberry32, rngRange } from './random.js';

// --- small painting helpers, shared by every scene ---
function circ(g, x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
function ell(g, x, y, rx, ry, fill, rot = 0) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 6.2832); g.fill(); }
function rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
function poly(g, pts, fill) { g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); }
function line(g, x1, y1, x2, y2, stroke, w = 2) { g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function arcStroke(g, x, y, r, a1, a2, stroke, w = 2) { g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a1, a2); g.stroke(); }
function vGrad(g, y1, y2, stops) { const gr = g.createLinearGradient(0, y1, 0, y2); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; }
function glow(g, x, y, r, color) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
function starField(g, rng, n, yMax, alpha = 0.9) {
  for (let i = 0; i < n; i++) { const x = rng() * 460, y = rng() * yMax, r = rngRange(rng, 0.7, 2.1);
    g.globalAlpha = alpha * rngRange(rng, 0.35, 1); circ(g, x, y, r, '#fdf6dd'); }
  g.globalAlpha = 1;
}
function gull(g, x, y, s, color) { arcStroke(g, x - s * 0.55, y, s * 0.55, 3.5, 5.9, color, 2.4); arcStroke(g, x + s * 0.55, y, s * 0.55, 3.5, 5.9, color, 2.4); }
function finishPainting(g, rng) { // brush grain + vignette, identical on both panels
  for (let i = 0; i < 260; i++) { g.globalAlpha = 0.05; circ(g, rng() * 460, rng() * 460, rngRange(rng, 1, 3), rng() > 0.5 ? '#ffffff' : '#000000'); }
  g.globalAlpha = 1;
  const gr = g.createRadialGradient(230, 225, 190, 230, 230, 360);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,6,4,0.34)');
  g.fillStyle = gr; g.fillRect(0, 0, 460, 460);
}
function litWindow(g, x, y, w, h, lit, frame = '#2a1c14') {
  rect(g, x - 2, y - 2, w + 4, h + 4, frame);
  rect(g, x, y, w, h, lit ? '#ffd98a' : '#1d2b36');
  if (lit) { rect(g, x + 2, y + 2, w - 4, 4, 'rgba(255,255,255,0.55)'); }
  line(g, x + w / 2, y, x + w / 2, y + h, frame, 2); line(g, x, y + h / 2, x + w, y + h / 2, frame, 2);
}

// --- Case I: Harbor at Dusk ---
function paintHarbor(g, twin) {
  const rng = mulberry32(1101);
  rect(g, 0, 0, 460, 276, vGrad(g, 0, 276, [[0, '#2b2350'], [0.45, '#7a3a5e'], [0.78, '#c65a35'], [1, '#eda257']]));
  starField(g, rng, 60, 130, 0.75);
  glow(g, 378, 74, 74, 'rgba(255,240,200,0.5)');
  circ(g, 378, 74, 30, '#f7ead0'); circ(g, 366, 62, 26, 'rgba(240,220,185,0.6)');
  if (!twin.has('moon-crater')) { circ(g, 388, 84, 7, '#d9c49c'); circ(g, 366, 88, 4.5, '#d9c49c'); circ(g, 392, 60, 4, '#e2cfa8'); }
  gull(g, 108, 54, 17, '#241b38'); gull(g, 212, 92, 13, '#33244a'); gull(g, 286, 44, 11, '#241b38');
  if (twin.has('third-gull')) gull(g, 168, 66, 19, '#1d1530');
  poly(g, [[0, 252], [90, 224], [190, 248], [300, 228], [460, 254], [460, 284], [0, 284]], '#3a2a52');
  rect(g, 0, 272, 460, 188, vGrad(g, 272, 460, [[0, '#8a4a4a'], [0.25, '#3d4a63'], [1, '#16283e']]));
  for (let i = 0; i < 90; i++) { const y = rngRange(rng, 280, 452), x = rng() * 460, w = rngRange(rng, 8, 34);
    g.globalAlpha = rngRange(rng, 0.1, 0.4); rect(g, x, y, w, 2, rng() > 0.6 ? '#f2b879' : '#9fc4d8'); }
  g.globalAlpha = 1;
  for (let i = 0; i < 26; i++) { const y = 282 + i * 7; g.globalAlpha = 0.5 - i * 0.014; rect(g, 378 - rngRange(rng, 4, 22), y, rngRange(rng, 10, 40), 2.4, '#ffe9b8'); }
  g.globalAlpha = 1;
  // lighthouse on its rocks, beam sweeping the water
  poly(g, [[18, 460], [34, 356], [70, 330], [118, 348], [132, 460]], '#241d33');
  poly(g, [[40, 460], [58, 380], [96, 372], [112, 460]], '#322845');
  const beam = twin.has('lamp-green') ? 'rgba(120,255,190,0.20)' : 'rgba(255,220,150,0.22)';
  poly(g, [[92, 140], [330, 196], [330, 246], [92, 158]], beam);
  for (let i = 0; i < 5; i++) { const y = 168 + i * 34, w = 40 - i * 1.6;
    poly(g, [[84 - w / 2, y + 34], [84 + w / 2, y + 34], [84 + (w - 3) / 2, y], [84 - (w - 3) / 2, y]], i % 2 ? '#a83a34' : '#e8dcc4'); }
  rect(g, 62, 158, 44, 10, '#2a1c2e'); rect(g, 70, 132, 28, 26, '#2a1c2e');
  glow(g, 84, 148, 46, twin.has('lamp-green') ? 'rgba(90,255,170,0.75)' : 'rgba(255,214,130,0.8)');
  circ(g, 84, 148, 10, twin.has('lamp-green') ? '#4dff9d' : '#ffe2a0');
  poly(g, [[66, 132], [102, 132], [84, 112]], '#1d1530');
  litWindow(g, 78, 206, 12, 16, true); litWindow(g, 78, 274, 12, 16, true);
  // harbor houses, right shore
  const houses = [[352, 238, 52, 96, '#5a3a44'], [398, 222, 62, 112, '#6b4350'], [330, 262, 40, 72, '#4a3248']];
  for (const [x, y, w, h, c] of houses) { rect(g, x, y, w, h, c); poly(g, [[x - 5, y], [x + w + 5, y], [x + w / 2, y - 26]], '#2e2138'); }
  rect(g, 418, 192, 12, 26, '#3a2a3a');
  if (!twin.has('smoke-gone')) { ell(g, 426, 182, 9, 7, 'rgba(240,230,220,0.85)'); ell(g, 436, 166, 12, 9, 'rgba(240,230,220,0.65)'); ell(g, 448, 148, 15, 11, 'rgba(240,230,220,0.45)'); }
  litWindow(g, 362, 254, 14, 18, true); litWindow(g, 362, 292, 14, 18, false);
  litWindow(g, 399, 268, 15, 19, !twin.has('window-dark')); litWindow(g, 430, 244, 14, 18, true);
  litWindow(g, 430, 292, 14, 18, true); litWindow(g, 338, 282, 12, 16, true);
  // boats
  const boat = (x, y, s, sail) => { line(g, x, y - 62 * s, x, y, '#1d1530', 3);
    poly(g, [[x + 3, y - 60 * s], [x + 3, y - 6], [x + 34 * s, y - 6]], sail);
    poly(g, [[x - 3, y - 52 * s], [x - 3, y - 6], [x - 26 * s, y - 6]], '#e8dcc4');
    poly(g, [[x - 30 * s, y], [x + 38 * s, y], [x + 26 * s, y + 13 * s], [x - 18 * s, y + 13 * s]], '#33203a');
    circ(g, x + 30 * s, y - 12, 3.4, '#ffd98a'); };
  boat(158, 348, 0.9, '#e8dcc4');
  boat(252, 356, 1.15, twin.has('sail-crimson') ? '#b03040' : '#f2e3c2');
  boat(96, 416, 0.7, '#dcc9a8');
  // buoy
  ell(g, 332, 420, 30, 6, 'rgba(160,200,220,0.35)');
  poly(g, [[318, 412], [346, 412], [340, 384], [324, 384]], '#b03a34');
  if (!twin.has('buoy-stripe')) rect(g, 321, 394, 22, 8, '#f2e3c2');
  circ(g, 332, 380, 5, '#ffd98a'); line(g, 332, 384, 332, 374, '#1d1530', 3);
  // pier posts + crates in the foreground
  for (const x of [196, 300, 404]) { rect(g, x, 404, 9, 56, '#1d1530'); ell(g, x + 4, 452, 16, 4, 'rgba(160,200,220,0.3)'); }
  rect(g, 8, 414, 42, 42, '#4a3226'); line(g, 8, 414, 50, 456, '#33221a', 3); line(g, 50, 414, 8, 456, '#33221a', 3);
  ell(g, 428, 432, 17, 24, '#5a3d2a'); arcStroke(g, 428, 432, 17, 0, 6.2832, '#33221a', 3);
  finishPainting(g, rng);
}

// --- Case II: The Clockmaker's Shop ---
function gear(g, x, y, r, teeth, fill) {
  g.fillStyle = fill; g.beginPath();
  for (let i = 0; i < teeth * 2; i++) { const a = (i / (teeth * 2)) * 6.2832, rr = i % 2 ? r * 0.82 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fill(); circ(g, x, y, r * 0.34, '#241812');
}
function clockFace(g, x, y, r, hourAngle, minAngle) {
  circ(g, x, y, r, '#4a2f1d'); circ(g, x, y, r * 0.88, '#8a5a33'); circ(g, x, y, r * 0.8, '#f2e3c2');
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832;
    line(g, x + Math.sin(a) * r * 0.66, y - Math.cos(a) * r * 0.66, x + Math.sin(a) * r * 0.76, y - Math.cos(a) * r * 0.76, '#3a2a1a', i % 3 ? 2 : 4); }
  line(g, x, y, x + Math.sin(hourAngle) * r * 0.45, y - Math.cos(hourAngle) * r * 0.45, '#2a1c10', 5);
  line(g, x, y, x + Math.sin(minAngle) * r * 0.68, y - Math.cos(minAngle) * r * 0.68, '#2a1c10', 3.4);
  circ(g, x, y, 4.5, '#a31f24');
}
function paintClockmaker(g, twin) {
  const rng = mulberry32(2202);
  rect(g, 0, 0, 460, 460, vGrad(g, 0, 460, [[0, '#4a3423'], [0.7, '#3a281a'], [1, '#2a1c12']]));
  for (let x = 0; x < 460; x += 46) line(g, x, 0, x, 356, 'rgba(0,0,0,0.22)', 2);
  rect(g, 0, 356, 460, 104, '#33200f');
  for (let i = 0; i < 7; i++) line(g, 0, 366 + i * 14, 460, 366 + i * 14, 'rgba(0,0,0,0.35)', 2);
  ell(g, 230, 434, 170, 24, '#6e2f35'); ell(g, 230, 434, 140, 17, '#8a4048'); ell(g, 230, 434, 100, 11, '#6e2f35');
  // window with the moon
  rect(g, 26, 48, 80, 108, '#241812'); rect(g, 32, 54, 68, 96, '#16283e');
  starField(g, rng, 22, 150, 0.8);
  if (!twin.has('moon-window')) { circ(g, 66, 96, 17, '#f7ead0'); circ(g, 58, 90, 14, '#16283e'); }
  line(g, 66, 54, 66, 150, '#241812', 4); line(g, 32, 102, 100, 102, '#241812', 4);
  poly(g, [[26, 48], [44, 48], [38, 156], [26, 156]], '#7a3040'); poly(g, [[106, 48], [88, 48], [94, 156], [106, 156]], '#7a3040');
  // the great clock
  glow(g, 230, 116, 96, 'rgba(255,214,140,0.28)');
  clockFace(g, 230, 116, 62, twin.has('great-clock') ? 0.62 : 5.76, 5.5);
  poly(g, [[196, 52], [264, 52], [230, 30]], '#4a2f1d'); circ(g, 230, 28, 6, '#c9a24b');
  // pendulum clock, right wall
  rect(g, 338, 84, 56, 168, '#3d2817'); rect(g, 344, 90, 44, 156, '#54381f');
  clockFace(g, 366, 122, 21, 2.4, 0.8);
  line(g, 366, 148, 366, 196, '#c9a24b', 3);
  if (!twin.has('pendulum-bob')) { circ(g, 366, 202, 12, '#e8c877'); circ(g, 366, 202, 7, '#c9a24b'); }
  rect(g, 344, 224, 44, 22, 'rgba(255,230,180,0.16)');
  // key board
  rect(g, 92, 206, 56, 92, '#54381f'); rect(g, 96, 210, 48, 84, '#6b4a2a');
  const key = (x, y, c) => { arcStroke(g, x, y, 6, 0, 6.2832, c, 3); line(g, x, y + 6, x, y + 26, c, 3.4);
    line(g, x, y + 20, x + 8, y + 20, c, 3); line(g, x, y + 26, x + 8, y + 26, c, 3); };
  key(108, 224, '#c9a24b'); key(132, 224, '#9db8b4'); key(108, 264, '#9db8b4');
  if (twin.has('extra-key')) key(126, 244, '#e8c877');
  // shelves of jars and small clocks
  for (const sy of [308, 352]) { rect(g, 296, sy, 150, 8, '#54381f'); }
  const jar = (x, y, c) => { rect(g, x - 13, y - 34, 26, 34, c); rect(g, x - 9, y - 42, 18, 9, '#8a5a33');
    ell(g, x, y - 18, 8, 11, 'rgba(255,255,255,0.28)'); };
  jar(330, 308, twin.has('jar-violet') ? '#7a4a9e' : '#c98a2e'); jar(368, 308, '#3d7a6e'); jar(404, 308, '#a34a4a');
  clockFace(g, 322, 330, 17, 1.2, 3.6); jar(366, 352, '#4a6a9e'); gear(g, 412, 332, 19, 9, '#c9a24b');
  gear(g, 176, 238, 26, 10, '#8a6a3a'); gear(g, 216, 262, 17, 8, '#c9a24b'); gear(g, 150, 282, 13, 8, '#6b4a2a');
  // framed pictures
  rect(g, 252, 196, 44, 56, '#c9a24b'); rect(g, 257, 201, 34, 46, '#2e4a5a'); circ(g, 274, 218, 9, '#f2e3c2'); poly(g, [[257, 247], [274, 228], [291, 247]], '#1d3330');
  // workbench
  rect(g, 36, 398, 388, 16, '#6b4a2a'); rect(g, 48, 414, 14, 40, '#4a2f1d'); rect(g, 398, 414, 14, 40, '#4a2f1d');
  rect(g, 36, 390, 388, 10, '#8a5a33');
  gear(g, 210, 382, 16, 9, '#c9a24b'); gear(g, 238, 388, 11, 8, '#9db8b4');
  line(g, 300, 392, 336, 378, '#9db8b4', 4); circ(g, 340, 376, 6, '#9db8b4');
  // ledger
  poly(g, [[244, 392], [292, 392], [292, 414], [244, 414]], twin.has('book-spine') ? '#2e6e4a' : '#8a3038');
  rect(g, 250, 396, 36, 14, '#f2e3c2'); line(g, 254, 401, 282, 401, '#8a7a5a', 2); line(g, 254, 406, 278, 406, '#8a7a5a', 2);
  // bench lamp
  line(g, 404, 398, 404, 372, '#2a1c10', 5); ell(g, 404, 400, 18, 6, '#2a1c10');
  glow(g, 404, 356, 58, 'rgba(255,214,140,0.5)');
  poly(g, [[380, 366], [428, 366], [416, 338], [392, 338]], twin.has('lamp-shade') ? '#1f6e6e' : '#d98a3a');
  circ(g, 404, 366, 7, '#ffe2a0');
  // the shop cat, asleep on the bench
  ell(g, 150, 394, 34, 15, '#2e2a33'); circ(g, 122, 382, 15, '#2e2a33');
  poly(g, [[112, 372], [116, 358], [124, 370]], '#2e2a33'); poly(g, [[126, 370], [134, 358], [136, 372]], '#2e2a33');
  arcStroke(g, 182, 392, 15, 3.6, 5.6, '#2e2a33', 7);
  if (twin.has('cat-eyes')) { circ(g, 117, 382, 2.6, '#ffd75e'); circ(g, 128, 382, 2.6, '#ffd75e'); }
  else { arcStroke(g, 117, 380, 4, 0.3, 2.8, '#0e0c12', 2); arcStroke(g, 128, 380, 4, 0.3, 2.8, '#0e0c12', 2); }
  // hanging bulbs
  for (const [x, len] of [[150, 40], [310, 30]]) { line(g, x, 0, x, len, '#1d1208', 2.4); glow(g, x, len + 10, 34, 'rgba(255,214,140,0.45)'); circ(g, x, len + 10, 7, '#ffe2a0'); }
  finishPainting(g, rng);
}

// --- Case III: Night Market of Lanterns ---
function lantern(g, x, y, r, color) {
  glow(g, x, y, r * 2.6, 'rgba(255,190,110,0.35)');
  ell(g, x, y, r, r * 1.18, color);
  for (const f of [-0.55, 0, 0.55]) arcStroke(g, x + f * r, y, r * 1.05, 1.2, 4.9, 'rgba(90,30,20,0.45)', 1.6);
  rect(g, x - r * 0.4, y - r * 1.32, r * 0.8, 5, '#8a5a33'); rect(g, x - r * 0.4, y + r * 1.18, r * 0.8, 5, '#8a5a33');
  line(g, x, y + r * 1.3, x, y + r * 1.9, '#c93a3a', 2.4);
  circ(g, x, y, r * 0.34, 'rgba(255,240,200,0.85)');
}
function paintMarket(g, twin) {
  const rng = mulberry32(3303);
  rect(g, 0, 0, 460, 460, vGrad(g, 0, 460, [[0, '#141c3e'], [0.55, '#26305e'], [1, '#3a2a4e']]));
  starField(g, rng, 80, 170);
  circ(g, 424, 44, 17, '#f7ead0'); circ(g, 416, 38, 14, '#1a2248');
  poly(g, [[0, 196], [70, 168], [150, 190], [240, 162], [340, 188], [460, 166], [460, 460], [0, 460]], '#1c1832');
  // lantern strings across the street
  const stringRow = (y, sag, n, r, skipIdx = -1, tealIdx = -1) => {
    g.strokeStyle = 'rgba(240,220,190,0.5)'; g.lineWidth = 1.6; g.beginPath();
    for (let x = -10; x <= 470; x += 12) { const yy = y + Math.sin((x / 460) * Math.PI) * sag; x < 0 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
    g.stroke();
    const cols = ['#d9483b', '#e88a3a', '#e8c84a', '#c93a6e', '#e86a3a'];
    for (let i = 0; i < n; i++) { if (i === skipIdx) continue;
      const x = 30 + (i * 400) / (n - 1), yy = y + Math.sin((x / 460) * Math.PI) * sag;
      line(g, x, yy, x, yy + 9, 'rgba(240,220,190,0.6)', 1.6);
      lantern(g, x, yy + 9 + r, r, i === tealIdx ? '#1f9e9e' : cols[i % cols.length]); }
  };
  stringRow(34, 30, 7, 15, -1, twin.has('lantern-teal') ? 1 : -1); // teal lantern lands near (118,92)
  stringRow(96, 26, 6, 13, twin.has('lantern-missing') ? 4 : -1);  // gap near (342,128)
  stringRow(150, 20, 8, 10);
  // stalls
  const stall = (x, y, w, awnA, awnB) => {
    rect(g, x, y + 34, w, 150, '#33241e');
    for (let i = 0; i < 6; i++) poly(g, [[x - 8 + i * (w + 16) / 6, y + 34], [x - 8 + (i + 1) * (w + 16) / 6, y + 34],
      [x + 6 + (i + 1) * (w - 12) / 6, y], [x + 6 + i * (w - 12) / 6, y]], i % 2 ? awnA : awnB);
    rect(g, x - 8, y + 32, w + 16, 7, '#241812');
    glow(g, x + w / 2, y + 84, 74, 'rgba(255,190,110,0.30)');
  };
  stall(28, 228, 150, twin.has('awning-stripe') ? '#7a3a7e' : '#b03040', '#f2e3c2');
  stall(196, 240, 150, '#1f6e6e', '#f2e3c2');
  stall(352, 228, 108, '#c96a2e', '#f2e3c2');
  // center sign: star, or moon in the twin
  rect(g, 198, 186, 64, 44, '#5a3a22'); rect(g, 202, 190, 56, 36, '#f2e3c2');
  if (twin.has('sign-moon')) { circ(g, 232, 208, 13, '#c96a2e'); circ(g, 224, 203, 11, '#f2e3c2'); }
  else { g.fillStyle = '#c96a2e'; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = i % 2 ? 6.5 : 15;
      const px = 230 + Math.cos(a) * rr, py = 208 + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.fill(); }
  line(g, 206, 186, 206, 172, '#8a5a33', 3); line(g, 254, 186, 254, 172, '#8a5a33', 3);
  // banner flags on the right stall
  line(g, 356, 200, 456, 200, 'rgba(240,220,190,0.7)', 2);
  const flagCols = ['#d9483b', '#e8c84a', '#1f9e9e', '#c93a6e', '#e88a3a'];
  for (let i = 0; i < 5; i++) { if (twin.has('banner-flag') && i === 3) continue;
    const x = 362 + i * 20; poly(g, [[x, 200], [x + 16, 200], [x + 8, 222]], flagCols[i]); }
  // cat on the left stall roof (twin only)
  if (twin.has('roof-cat')) { ell(g, 150, 200, 20, 10, '#14101e'); circ(g, 132, 192, 10, '#14101e');
    poly(g, [[125, 186], [128, 176], [133, 185]], '#14101e'); poly(g, [[134, 185], [140, 176], [141, 187]], '#14101e');
    arcStroke(g, 168, 196, 10, 3.8, 5.8, '#14101e', 5); circ(g, 129, 192, 1.8, '#ffd75e'); circ(g, 135, 192, 1.8, '#ffd75e'); }
  // goods: jars, fabrics, hanging dried peppers
  for (let i = 0; i < 4; i++) { rect(g, 44 + i * 32, 300, 24, 34, ['#a34a4a', '#3d7a6e', '#c98a2e', '#4a6a9e'][i]); rect(g, 48 + i * 32, 292, 16, 9, '#8a5a33'); }
  for (let i = 0; i < 3; i++) rect(g, 210 + i * 26, 292, 20, 52, ['#7a3a7e', '#1f6e6e', '#b03040'][i]);
  for (let i = 0; i < 5; i++) { const x = 366 + i * 18; line(g, x, 268, x, 286, '#5a7a3a', 2);
    ell(g, x, 296, 5, 11, '#c93a3a', 0.3); ell(g, x + 3, 314, 5, 11, '#d9483b', -0.3); }
  // orange pile
  rect(g, 282, 366, 76, 30, '#5a3d2a'); line(g, 282, 380, 358, 380, '#3d2817', 3);
  const oranges = [[296, 360], [318, 360], [340, 360], [307, 342], [329, 342]];
  for (const [x, y] of oranges) { circ(g, x, y, 13, '#e88a2e'); circ(g, x - 4, y - 5, 4, 'rgba(255,255,255,0.5)'); ell(g, x + 3, y - 13, 5, 3, '#3d7a3a', 0.5); }
  if (twin.has('extra-orange')) { circ(g, 318, 324, 13, '#f09a3a'); circ(g, 314, 319, 4, 'rgba(255,255,255,0.55)'); ell(g, 321, 311, 5, 3, '#3d7a3a', 0.5); }
  // soup pot with steam
  ell(g, 404, 356, 30, 12, '#2e2a33'); poly(g, [[376, 352], [432, 352], [424, 386], [384, 386]], '#3d3844');
  ell(g, 404, 352, 28, 9, '#c96a2e'); circ(g, 392, 350, 5, '#e8a04a'); circ(g, 414, 354, 4, '#e8a04a');
  if (!twin.has('steam-gone')) for (const dx of [-14, 0, 14]) {
    g.strokeStyle = 'rgba(245,240,230,0.75)'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath();
    g.moveTo(404 + dx, 340); g.bezierCurveTo(396 + dx, 326, 412 + dx, 318, 404 + dx, 304); g.stroke(); }
  // festival drum
  ell(g, 70, 376, 30, 11, '#f2e3c2'); rect(g, 40, 376, 60, 34, twin.has('drum-color') ? '#2e5a9e' : '#b03040');
  ell(g, 70, 410, 30, 10, twin.has('drum-color') ? '#24497e' : '#8a2432');
  for (let i = 0; i < 5; i++) line(g, 46 + i * 12, 378, 52 + i * 12, 408, 'rgba(242,227,194,0.65)', 2.4);
  line(g, 96, 360, 116, 344, '#8a5a33', 4); circ(g, 118, 342, 6, '#c93a3a');
  // crowd silhouettes along the bottom
  const heads = [[30, 448, 20], [86, 456, 23], [150, 446, 19], [214, 458, 24], [282, 448, 20], [352, 458, 23], [424, 448, 20]];
  for (const [x, y, r] of heads) { circ(g, x, y, r, '#120e20'); ell(g, x, y + r + 16, r * 1.5, 22, '#120e20'); }
  circ(g, 150, 428, 12, '#1c1832'); rect(g, 132, 424, 36, 6, '#1c1832'); // one hat
  finishPainting(g, rng);
}

// --- Case IV: The Observatory ---
function pine(g, x, y, s, color) {
  rect(g, x - 3 * s, y - 14 * s, 6 * s, 14 * s, '#2a1c12');
  for (let i = 0; i < 3; i++) poly(g, [[x - (26 - i * 6) * s, y - (12 + i * 20) * s],
    [x + (26 - i * 6) * s, y - (12 + i * 20) * s], [x, y - (44 + i * 20) * s]], color);
}
function paintObservatory(g, twin) {
  const rng = mulberry32(4404);
  rect(g, 0, 0, 460, 460, vGrad(g, 0, 460, [[0, '#0a1230'], [0.6, '#16224e'], [1, '#24365e']]));
  starField(g, rng, 190, 330);
  g.save(); g.translate(230, 130); g.rotate(-0.5);
  const mw = g.createLinearGradient(-260, 0, 260, 0);
  mw.addColorStop(0, 'rgba(200,215,255,0)'); mw.addColorStop(0.5, 'rgba(200,215,255,0.16)'); mw.addColorStop(1, 'rgba(200,215,255,0)');
  g.fillStyle = mw; g.fillRect(-280, -34, 560, 68); g.restore();
  // constellation, one star may go out
  const con = [[216, 96], [240, 74], [262, 58], [288, 66], [306, 92]];
  for (let i = 0; i < con.length - 1; i++) line(g, con[i][0], con[i][1], con[i + 1][0], con[i + 1][1], 'rgba(190,210,255,0.55)', 1.6);
  con.forEach(([x, y], i) => { if (twin.has('star-missing') && i === 2) return;
    glow(g, x, y, 13, 'rgba(220,232,255,0.8)'); circ(g, x, y, 3.6, '#ffffff'); });
  // comet, flying one way or the other
  const dir = twin.has('comet-flip') ? 1 : -1;
  for (let i = 0; i < 5; i++) { g.globalAlpha = 0.55 - i * 0.1;
    line(g, 120, 70, 120 + dir * (58 + i * 9), 70 - 26 - i * 5, '#bfe0ff', 5 - i * 0.8); }
  g.globalAlpha = 1; glow(g, 120, 70, 26, 'rgba(190,225,255,0.9)'); circ(g, 120, 70, 7, '#ffffff');
  // ringed planet
  glow(g, 372, 84, 52, 'rgba(255,220,170,0.35)');
  circ(g, 372, 84, 22, '#e0b184'); arcStroke(g, 372, 78, 20, 3.4, 5.9, '#c98a5a', 5); arcStroke(g, 372, 92, 19, 0.4, 2.6, '#c98a5a', 4);
  if (!twin.has('planet-ring')) { g.strokeStyle = '#f2d8a8'; g.lineWidth = 5;
    g.beginPath(); g.ellipse(372, 84, 40, 12, -0.32, 0, 6.2832); g.stroke();
    g.strokeStyle = 'rgba(242,216,168,0.55)'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(372, 84, 48, 15, -0.32, 0, 6.2832); g.stroke(); }
  // crescent moon, phase flips in the twin
  glow(g, 52, 150, 40, 'rgba(247,234,208,0.4)');
  circ(g, 52, 150, 20, '#f7ead0');
  circ(g, 52 + (twin.has('moon-phase') ? -9 : 9), 144, 17, '#101a3e');
  // mountains + pines
  poly(g, [[0, 330], [80, 262], [150, 318], [240, 272], [340, 326], [460, 282], [460, 460], [0, 460]], '#141f3e');
  poly(g, [[66, 278], [80, 262], [94, 278], [86, 284], [78, 278], [72, 285]], '#dfe9f5');
  rect(g, 0, 392, 460, 68, '#101a30');
  pine(g, 34, 420, 1.1, '#0e2a26'); pine(g, 436, 428, 1.25, '#0e2a26'); pine(g, 396, 402, 0.8, '#12332c');
  // the dome building
  rect(g, 118, 306, 168, 122, '#3a4468'); rect(g, 118, 306, 168, 12, '#4a567e');
  for (let x = 130; x < 280; x += 24) line(g, x, 318, x, 428, 'rgba(0,0,0,0.25)', 2);
  g.fillStyle = '#5a6a96'; g.beginPath(); g.arc(202, 306, 86, Math.PI, 0); g.closePath(); g.fill();
  g.fillStyle = '#6d7fae'; g.beginPath(); g.arc(202, 306, 86, Math.PI, -2.2); g.lineTo(202, 306); g.closePath(); g.fill();
  poly(g, [[196, 222], [224, 228], [252, 306], [214, 306]], '#0a1230'); // dome slit
  line(g, 196, 222, 196, 168, '#c9d4ea', 3);
  poly(g, [[196, 168], [228, 176], [196, 186]], twin.has('dome-flag') ? '#c93a3a' : '#1f9e9e');
  circ(g, 196, 166, 4, '#e8c877');
  litWindow(g, 142, 322, 16, 22, twin.has('window-lit'), '#141c30');
  litWindow(g, 196, 322, 16, 22, true, '#141c30'); litWindow(g, 244, 322, 16, 22, true, '#141c30');
  litWindow(g, 142, 372, 16, 22, true, '#141c30'); litWindow(g, 244, 372, 16, 22, false, '#141c30');
  poly(g, [[190, 428], [190, 386], [202, 374], [214, 386], [214, 428]], '#241c14'); circ(g, 208, 404, 3, '#e8c877');
  // telescope on its tripod, aimed at the planet
  const tube = twin.has('scope-brass') ? '#b06a3a' : '#c9a24b';
  g.save(); g.translate(292, 262); g.rotate(-0.62);
  rect(g, -52, -11, 104, 22, tube); rect(g, 38, -14, 16, 28, '#8a5a33'); rect(g, -64, -7, 14, 14, '#5a3d22');
  circ(g, 56, 0, 8, '#bfe0ff'); g.restore();
  line(g, 292, 272, 262, 340, '#4a3423', 6); line(g, 292, 272, 322, 340, '#4a3423', 6); line(g, 292, 272, 292, 344, '#4a3423', 6);
  circ(g, 292, 266, 9, '#8a5a33');
  // star chart on an easel
  line(g, 62, 428, 84, 356, '#5a3d22', 5); line(g, 106, 428, 84, 356, '#5a3d22', 5);
  rect(g, 48, 356, 72, 58, '#e8dcc0'); rect(g, 52, 360, 64, 50, '#1c2a4e');
  const chartStars = [[62, 372], [78, 384], [94, 374], [104, 392], [70, 400]];
  for (let i = 0; i < chartStars.length - 1; i++) line(g, chartStars[i][0], chartStars[i][1], chartStars[i + 1][0], chartStars[i + 1][1], 'rgba(190,210,255,0.6)', 1.4);
  for (const [x, y] of chartStars) circ(g, x, y, 2.6, '#ffffff');
  if (twin.has('chart-star')) { glow(g, 84, 398, 12, 'rgba(255,215,94,0.9)'); circ(g, 84, 398, 4, '#ffd75e'); }
  // owl on its post
  rect(g, 398, 352, 10, 76, '#3d2817'); rect(g, 384, 346, 38, 8, '#4a3423');
  ell(g, 404, 322, 17, 24, '#6b4a2a'); ell(g, 404, 330, 11, 15, '#c9a878');
  circ(g, 404, 302, 14, '#7a5636'); poly(g, [[392, 292], [396, 280], [402, 290]], '#6b4a2a');
  poly(g, [[416, 292], [412, 280], [406, 290]], '#6b4a2a');
  if (twin.has('owl-eyes')) { circ(g, 398, 302, 4.4, '#ffd75e'); circ(g, 410, 302, 4.4, '#ffd75e');
    circ(g, 398, 302, 2, '#14100a'); circ(g, 410, 302, 2, '#14100a'); }
  else { arcStroke(g, 398, 300, 4.4, 0.3, 2.8, '#2a1c10', 2.2); arcStroke(g, 410, 300, 4.4, 0.3, 2.8, '#2a1c10', 2.2); }
  poly(g, [[400, 308], [408, 308], [404, 314]], '#e88a2e');
  // fence + path lantern
  for (let x = 300; x <= 444; x += 24) { rect(g, x, 396, 6, 34, '#2a3450'); poly(g, [[x, 396], [x + 6, 396], [x + 3, 388]], '#2a3450'); }
  line(g, 298, 406, 452, 406, '#2a3450', 4); line(g, 298, 420, 452, 420, '#2a3450', 4);
  rect(g, 326, 392, 6, 38, '#1c2438');
  if (!twin.has('fence-lantern')) glow(g, 330, 404, 34, 'rgba(255,214,140,0.75)');
  rect(g, 320, 392, 19, 24, '#1c2438'); rect(g, 323, 395, 13, 18, twin.has('fence-lantern') ? '#141c30' : '#ffd98a');
  poly(g, [[317, 392], [342, 392], [330, 380]], '#1c2438');
  finishPainting(g, rng);
}

// --- Case V: Botanical Glasshouse ---
function leaf(g, x, y, len, angle, color) {
  g.save(); g.translate(x, y); g.rotate(angle); g.fillStyle = color; g.beginPath();
  g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  g.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0); g.fill();
  g.strokeStyle = 'rgba(20,60,30,0.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(2, 0); g.lineTo(len - 3, 0); g.stroke();
  g.restore();
}
function butterfly(g, x, y, color) {
  ell(g, x - 11, y - 6, 12, 8, color, -0.6); ell(g, x + 11, y - 6, 12, 8, color, 0.6);
  ell(g, x - 9, y + 7, 9, 6, color, 0.5); ell(g, x + 9, y + 7, 9, 6, color, -0.5);
  ell(g, x, y, 3.4, 11, '#2a1c2e'); arcStroke(g, x - 4, y - 16, 6, 3.4, 5.4, '#2a1c2e', 1.8);
  arcStroke(g, x + 4, y - 16, 6, 4.0, 6.0, '#2a1c2e', 1.8);
  circ(g, x - 11, y - 7, 3, 'rgba(255,255,255,0.8)'); circ(g, x + 11, y - 7, 3, 'rgba(255,255,255,0.8)');
}
function paintGlasshouse(g, twin) {
  const rng = mulberry32(5505);
  rect(g, 0, 0, 460, 460, vGrad(g, 0, 460, [[0, '#bfe3d8'], [0.5, '#8fc8ae'], [1, '#4a7a5e']]));
  // glass arches and panes
  for (const r of [120, 190, 262]) arcStroke(g, 230, 470, r + 190, Math.PI, 0, 'rgba(240,255,248,0.55)', 3);
  for (let i = 0; i <= 6; i++) { const a = Math.PI + (i / 6) * Math.PI;
    line(g, 230, 470, 230 + Math.cos(a) * 452, 470 + Math.sin(a) * 452, 'rgba(240,255,248,0.4)', 2.4); }
  if (!twin.has('sun-pane')) { glow(g, 392, 56, 62, 'rgba(255,240,180,0.95)'); circ(g, 392, 56, 24, '#ffe9a8'); circ(g, 392, 56, 17, '#fff6d8'); }
  for (let i = 0; i < 5; i++) { g.globalAlpha = 0.13; poly(g, [[330 + i * 26, 0], [356 + i * 26, 0], [220 + i * 26, 460], [170 + i * 26, 460]], '#fff6d8'); }
  g.globalAlpha = 1;
  // distant foliage silhouettes
  for (let i = 0; i < 26; i++) { const x = rng() * 460, y = rngRange(rng, 250, 400);
    leaf(g, x, y, rngRange(rng, 34, 74), rngRange(rng, -2.6, -0.5), rng() > 0.5 ? 'rgba(38,96,58,0.55)' : 'rgba(58,128,74,0.5)'); }
  // vine column, left
  rect(g, 52, 120, 16, 300, '#5a6e5e');
  for (let i = 0; i < 12; i++) { const y = 140 + i * 24, side = i % 2 ? 1 : -1;
    leaf(g, 60, y, 30, side > 0 ? -0.5 : Math.PI + 0.5, '#2e7a46'); }
  const vineCol = twin.has('vine-flower') ? '#fdf6ec' : '#e86a9e';
  for (const [x, y] of [[48, 196], [74, 224], [52, 252], [72, 176]]) {
    for (let p = 0; p < 5; p++) { const a = (p / 5) * 6.2832; circ(g, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, vineCol); }
    circ(g, x, y, 4, '#ffd75e'); }
  // branch with the little bird (it changes branches in the twin)
  g.strokeStyle = '#4a3423'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
  g.moveTo(0, 128); g.quadraticCurveTo(80, 104, 168, 118); g.stroke();
  for (const [x, y, a] of [[40, 116, -0.9], [84, 106, -1.2], [130, 112, -0.7], [160, 118, -1.4]]) leaf(g, x, y, 30, a, '#357a4a');
  const bx = twin.has('bird-moved') ? 142 : 108, by = twin.has('bird-moved') ? 100 : 96;
  ell(g, bx, by, 15, 11, '#3a7ac9', -0.3); circ(g, bx + 12, by - 8, 8.5, '#4a8ad9');
  ell(g, bx - 2, by + 3, 9, 6, '#f2e3c2', -0.3); poly(g, [[bx + 19, by - 9], [bx + 29, by - 6], [bx + 19, by - 3]], '#e88a2e');
  circ(g, bx + 14, by - 10, 2.2, '#14100a'); poly(g, [[bx - 13, by + 2], [bx - 30, by + 12], [bx - 12, by + 10]], '#2a5a9e');
  line(g, bx, by + 11, bx, by + 18, '#8a5a33', 2.4);
  butterfly(g, 128, 196, '#e88a3a');
  if (twin.has('butterfly')) butterfly(g, 356, 120, '#7a5ac9');
  // the great bloom
  g.strokeStyle = '#2e6e3e'; g.lineWidth = 8; g.beginPath(); g.moveTo(230, 330); g.quadraticCurveTo(222, 250, 230, 196); g.stroke();
  leaf(g, 228, 280, 62, 2.7, '#2e7a46'); leaf(g, 230, 306, 70, 0.35, '#357a4a');
  const petal = twin.has('great-flower') ? '#8a5ac9' : '#e86a9e';
  const petal2 = twin.has('great-flower') ? '#a87ad9' : '#f29ab8';
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.2832;
    ell(g, 230 + Math.cos(a) * 40, 150 + Math.sin(a) * 40, 30, 17, i % 2 ? petal : petal2, a); }
  circ(g, 230, 150, 24, '#e8a83a'); circ(g, 230, 150, 15, '#c9842e');
  for (let i = 0; i < 14; i++) { const a = rng() * 6.2832; circ(g, 230 + Math.cos(a) * rngRange(rng, 3, 13), 150 + Math.sin(a) * rngRange(rng, 3, 13), 2.4, '#7a4a1a'); }
  // fern, tallest frond may be missing
  const fronds = [[-1.9, 86], [-1.45, 104], [-1.05, 92], [-0.65, 78], [-2.3, 64]];
  fronds.forEach(([a, len], i) => { if (twin.has('leaf-missing') && i === 1) return;
    for (let s = 0; s < 7; s++) { const t = s / 7, x = 140 + Math.cos(a) * len * t, y = 356 + Math.sin(a) * len * t + t * t * 26;
      leaf(g, x, y, 26 * (1 - t * 0.55), a - 0.75, '#2e8a4e'); leaf(g, x, y, 26 * (1 - t * 0.55), a + 0.75, '#359a58'); } });
  poly(g, [[116, 356], [164, 356], [156, 398], [124, 398]], '#a85a3a'); rect(g, 112, 348, 56, 12, '#8a4630');
  // fountain
  ell(g, 230, 396, 74, 20, '#7a8a8e'); ell(g, 230, 390, 74, 19, '#9db4b8'); ell(g, 230, 390, 62, 14, '#7ac9d9');
  rect(g, 222, 344, 16, 44, '#8a9a9e'); ell(g, 230, 344, 30, 9, '#9db4b8'); circ(g, 230, 330, 8, '#8a9a9e');
  if (!twin.has('fountain-stream')) { g.strokeStyle = 'rgba(190,235,250,0.9)'; g.lineWidth = 3.4; g.lineCap = 'round';
    for (const dx of [-34, -18, 18, 34]) { g.beginPath(); g.moveTo(230, 330);
      g.quadraticCurveTo(230 + dx * 0.7, 318, 230 + dx, 388); g.stroke(); }
    line(g, 230, 330, 230, 306, 'rgba(190,235,250,0.95)', 4);
    for (const [x, y] of [[196, 384], [264, 384], [230, 300]]) circ(g, x, y, 3.4, '#dff4fc'); }
  // stone path + snail
  poly(g, [[196, 460], [264, 460], [246, 408], [214, 408]], '#c9bd9e');
  for (const [x, y, r] of [[228, 428, 15], [232, 448, 18]]) ell(g, x, y, r, r * 0.45, '#b3a582');
  if (twin.has('snail')) { ell(g, 176, 430, 17, 7, '#c9a878'); circ(g, 162, 420, 12, '#b06a3a');
    arcStroke(g, 162, 420, 7, 0, 6.2832, '#7a4630', 3); arcStroke(g, 162, 420, 3.4, 0, 6.2832, '#7a4630', 2.4);
    line(g, 190, 424, 196, 412, '#c9a878', 3); circ(g, 197, 411, 3, '#2a1c10'); }
  // pots row
  const pot = (x, y, s, c, plant) => { poly(g, [[x - 20 * s, y], [x + 20 * s, y], [x + 14 * s, y + 34 * s], [x - 14 * s, y + 34 * s]], c);
    rect(g, x - 23 * s, y - 8 * s, 46 * s, 10 * s, c);
    for (let i = 0; i < 5; i++) leaf(g, x, y - 8 * s, 34 * s, -1.57 + (i - 2) * 0.5, plant); };
  pot(66, 410, 1, '#a85a3a', '#2e7a46'); pot(316, 398, 1.05, twin.has('pot-color') ? '#2e5a9e' : '#b06a42', '#359a58');
  pot(392, 424, 0.8, '#8a4630', '#2e8a4e');
  // watering can, spout flips in the twin
  const flip = twin.has('can-flip') ? -1 : 1;
  ell(g, 392, 316, 26, 20, '#3d7a8a'); rect(g, 378, 290, 28, 12, '#2e6272');
  poly(g, [[392 + flip * 20, 308], [392 + flip * 52, 284], [392 + flip * 58, 294], [392 + flip * 24, 322]], '#3d7a8a');
  circ(g, 392 + flip * 56, 288, 8, '#2e6272');
  arcStroke(g, 392 - flip * 24, 310, 15, flip > 0 ? 1.8 : -1.3, flip > 0 ? 4.4 : 1.3, '#2e6272', 5);
  // mushrooms
  const shroom = (x, y, s) => { rect(g, x - 5 * s, y - 16 * s, 10 * s, 16 * s, '#f2e3c2');
    g.fillStyle = '#c93a3a'; g.beginPath(); g.arc(x, y - 14 * s, 15 * s, Math.PI, 0); g.closePath(); g.fill();
    circ(g, x - 6 * s, y - 22 * s, 3 * s, '#fdf6ec'); circ(g, x + 5 * s, y - 26 * s, 2.4 * s, '#fdf6ec'); };
  shroom(392, 424, 1); shroom(420, 430, 0.75);
  if (twin.has('mushroom-count')) shroom(404, 404, 0.9);
  // hanging pots
  for (const [x, len] of [[330, 60], [416, 96]]) { line(g, x, 0, x, len, '#4a5e4e', 2.4);
    poly(g, [[x - 18, len], [x + 18, len], [x + 12, len + 26], [x - 12, len + 26]], '#a85a3a');
    for (let i = 0; i < 5; i++) leaf(g, x, len + 22, 26, 0.6 + i * 0.5, '#359a58'); }
  finishPainting(g, rng);
}

// --- Case VI: The Twin Portrait ---
function rose(g, x, y, r, color) {
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; circ(g, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.58, color); }
  circ(g, x, y, r * 0.5, color); arcStroke(g, x, y, r * 0.3, 0.4, 4.6, 'rgba(90,20,30,0.55)', 2);
}
function paintPortrait(g, twin) {
  const rng = mulberry32(6606);
  rect(g, 0, 0, 460, 460, vGrad(g, 0, 460, [[0, '#27403a'], [0.7, '#1c322c'], [1, '#12241f']]));
  for (let x = 0; x < 460; x += 38) line(g, x, 0, x, 460, 'rgba(255,240,200,0.045)', 9);
  ell(g, 230, 446, 190, 26, '#5e2f38'); ell(g, 230, 446, 150, 18, '#7a4048');
  // curtain, right, with tassels
  for (let i = 0; i < 5; i++) { const x = 388 + i * 16;
    poly(g, [[x, 0], [x + 17, 0], [x + 12, 460], [x - 4, 460]], i % 2 ? '#6e2434' : '#84303f'); }
  rect(g, 384, 0, 76, 16, '#c9a24b');
  for (let i = 0; i < 4; i++) { const y = 150 + i * 62; if (twin.has('tassel') && i === 1) continue;
    line(g, 398, y, 398, y + 16, '#c9a24b', 2.6); poly(g, [[390, y + 16], [406, y + 16], [398, y + 38]], '#e8c877'); }
  // the little painting inside the painting
  rect(g, 330, 58, 96, 104, '#c9a24b'); rect(g, 337, 65, 82, 90, '#16283e');
  starField(g, rng, 16, 120, 0.8);
  if (!twin.has('mini-moon')) { circ(g, 384, 104, 13, '#f7ead0'); circ(g, 378, 99, 11, '#16283e'); }
  poly(g, [[337, 155], [366, 118], [392, 140], [419, 155]], '#1d3330');
  // drapery swag, left
  poly(g, [[0, 0], [120, 0], [66, 120], [0, 190]], '#5e2434');
  poly(g, [[0, 0], [84, 0], [44, 104], [0, 150]], '#6e2f3e');
  circ(g, 66, 118, 9, '#c9a24b');
  // candle on its stand
  rect(g, 40, 330, 52, 8, '#3d2817'); line(g, 66, 338, 66, 420, '#3d2817', 7); ell(g, 66, 424, 26, 7, '#3d2817');
  rect(g, 58, 288, 16, 44, '#f2e3c2'); ell(g, 66, 288, 9, 4, '#e2cfa8');
  line(g, 66, 288, 66, 280, '#2a1c10', 2.4);
  if (!twin.has('candle-flame')) { glow(g, 66, 268, 46, 'rgba(255,200,110,0.75)');
    ell(g, 66, 270, 7, 13, '#ffb84a'); ell(g, 66, 274, 3.6, 7, '#ffe9a8'); }
  // vase of roses, lower left
  poly(g, [[76, 396], [116, 396], [108, 446], [84, 446]], '#2e5a6e'); ell(g, 96, 396, 21, 6, '#3d7a8a');
  line(g, 96, 396, 78, 366, '#2e6e3e', 3); line(g, 96, 396, 96, 358, '#2e6e3e', 3); line(g, 96, 396, 114, 366, '#2e6e3e', 3);
  leaf(g, 86, 382, 22, 2.6, '#2e7a46'); leaf(g, 106, 382, 22, 0.5, '#2e7a46');
  rose(g, 78, 360, 13, '#c93a5e'); rose(g, 114, 360, 13, '#e86a8a');
  if (!twin.has('vase-flower')) rose(g, 96, 348, 15, '#b03050');
  // --- the sitter ---
  // chair back behind her
  arcStroke(g, 230, 300, 96, Math.PI * 1.08, Math.PI * 1.92, '#8a5a33', 10);
  circ(g, 140, 262, 9, '#c9a24b'); circ(g, 320, 262, 9, '#c9a24b');
  // gown
  poly(g, [[230, 300], [168, 330], [118, 460], [342, 460], [292, 330]], '#4a2a5e');
  poly(g, [[230, 300], [192, 330], [160, 460], [230, 460]], '#5a3670');
  poly(g, [[230, 300], [268, 330], [300, 460], [230, 460]], '#3e2450');
  for (let i = 0; i < 22; i++) { const x = rngRange(rng, 140, 320), y = rngRange(rng, 350, 452);
    circ(g, x, y, 2, 'rgba(232,200,119,0.7)'); }
  // bodice + brooch
  poly(g, [[196, 262], [264, 262], [282, 336], [178, 336]], '#5a3670');
  arcStroke(g, 230, 282, 40, 0.35, 2.79, '#e8c877', 3);
  if (twin.has('brooch-shape')) { circ(g, 230, 340, 13, '#e8c877'); circ(g, 236, 335, 11, '#5a3670'); }
  else { g.fillStyle = '#e8c877'; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = i % 2 ? 6 : 14;
      const px = 230 + Math.cos(a) * rr, py = 340 + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.fill(); circ(g, 230, 340, 4, '#c93a5e'); }
  // arms + glove
  g.strokeStyle = '#e8b89a'; g.lineWidth = 19; g.lineCap = 'round';
  g.beginPath(); g.moveTo(196, 286); g.quadraticCurveTo(150, 340, 152, 398); g.stroke();
  g.beginPath(); g.moveTo(264, 286); g.quadraticCurveTo(312, 340, 306, 400); g.stroke();
  ell(g, 152, 406, 13, 17, twin.has('glove') ? '#1c1a20' : '#f2e3c2', 0.2);
  ell(g, 306, 408, 13, 17, '#f2e3c2', -0.2);
  // neck + necklace of gems
  rect(g, 216, 226, 28, 44, '#e8b89a'); ell(g, 230, 268, 30, 12, '#e8b89a');
  const gems = twin.has('gem-count') ? 4 : 5;
  for (let i = 0; i < gems; i++) { const a = 0.5 + (i / (gems - 1)) * (Math.PI - 1);
    const x = 230 + Math.cos(a) * 30, y = 262 + Math.sin(a) * 24;
    circ(g, x, y, 6, '#c93a5e'); circ(g, x - 2, y - 2, 2, 'rgba(255,255,255,0.8)'); }
  // head + hair
  ell(g, 230, 182, 47, 58, '#f0c2a2');
  ell(g, 183, 192, 9, 14, '#e8b89a'); ell(g, 277, 192, 9, 14, '#e8b89a');
  if (!twin.has('earring')) { circ(g, 176, 206, 5, '#f7ead0'); circ(g, 176, 218, 6.5, '#fdf6ec'); }
  circ(g, 284, 206, 5, '#f7ead0'); circ(g, 284, 218, 6.5, '#fdf6ec');
  g.fillStyle = '#2e1c14'; g.beginPath(); g.ellipse(230, 140, 52, 40, 0, Math.PI, 0); g.fill();
  ell(g, 186, 168, 15, 34, '#2e1c14'); ell(g, 274, 168, 15, 34, '#2e1c14');
  circ(g, 230, 96, 27, '#2e1c14'); arcStroke(g, 230, 96, 19, 3.6, 5.8, '#4a3222', 4);
  rose(g, 292, 104, 14, twin.has('hair-flower') ? '#fdf6ec' : '#c93a5e');
  leaf(g, 278, 116, 20, 2.4, '#2e7a46');
  // face
  const browY = twin.has('eyebrow') ? 158 : 166;
  arcStroke(g, 204, browY + 6, 13, 3.7, 5.7, '#2e1c14', 3.6);
  arcStroke(g, 256, 172, 13, 3.7, 5.7, '#2e1c14', 3.6);
  ell(g, 204, 184, 8.5, 5, '#ffffff'); ell(g, 256, 184, 8.5, 5, '#ffffff');
  circ(g, 204, 184, 3.6, '#3a2a4a'); circ(g, 256, 184, 3.6, '#3a2a4a');
  arcStroke(g, 204, 182, 9, 3.5, 5.9, '#2e1c14', 2.4); arcStroke(g, 256, 182, 9, 3.5, 5.9, '#2e1c14', 2.4);
  line(g, 230, 188, 226, 206, '#d89a76', 3); arcStroke(g, 230, 206, 6, 0.4, 2.7, '#d89a76', 2.6);
  ell(g, 230, 222, 13, 5.5, '#b03050'); ell(g, 230, 219, 9, 3.4, '#c93a5e');
  ell(g, 196, 208, 11, 6, 'rgba(232,120,130,0.4)'); ell(g, 264, 208, 11, 6, 'rgba(232,120,130,0.4)');
  if (twin.has('beauty-mark')) circ(g, 258, 212, 3.2, '#2e1c14');
  // the cat at her feet, tail curls one way or the other
  ell(g, 368, 424, 30, 17, '#2e2a33'); circ(g, 342, 408, 15, '#2e2a33');
  poly(g, [[332, 398], [336, 384], [344, 396]], '#2e2a33'); poly(g, [[346, 396], [354, 384], [356, 398]], '#2e2a33');
  circ(g, 338, 408, 2.6, '#ffd75e'); circ(g, 348, 408, 2.6, '#ffd75e');
  if (twin.has('cat-tail')) arcStroke(g, 394, 404, 17, -0.4, 2.2, '#2e2a33', 8);
  else arcStroke(g, 394, 428, 17, 3.4, 5.9, '#2e2a33', 8);
  // letters on the floor
  rect(g, 128, 438, 40, 24, '#f2e3c2'); line(g, 128, 438, 148, 452, '#c9b88a', 2); line(g, 168, 438, 148, 452, '#c9b88a', 2);
  circ(g, 148, 450, 5, '#a31f24');
  finishPainting(g, rng);
}


// --- shared helpers for cases VII-XII ---
function pineTree(g, x, y, s, color = '#1f4d3a') {
  rect(g, x - 4 * s, y - 26 * s, 8 * s, 30 * s, '#5a3d24');
  for (let i = 0; i < 3; i++) {
    const w = (46 - i * 11) * s, ty = y - 20 * s - i * 34 * s;
    poly(g, [[x - w, ty], [x + w, ty], [x, ty - 52 * s]], color);
    poly(g, [[x - w * 0.45, ty - 26 * s], [x + w * 0.45, ty - 26 * s], [x, ty - 52 * s]], 'rgba(244,248,252,0.85)');
  }
}
function camel(g, x, y, s, body, blanket) {
  // legs
  for (const [lx, bend] of [[-30, 6], [-16, -4], [20, -5], [33, 7]]) {
    line(g, x + lx * s, y + 12 * s, x + (lx + bend) * s, y + 42 * s, body, 7 * s);
    line(g, x + (lx + bend) * s, y + 42 * s, x + (lx + bend + 3) * s, y + 74 * s, body, 6 * s);
  }
  ell(g, x, y, 46 * s, 25 * s, body);                       // body
  ell(g, x - 2 * s, y - 24 * s, 20 * s, 15 * s, body);      // hump
  line(g, x + 38 * s, y - 12 * s, x + 58 * s, y - 52 * s, body, 15 * s); // neck
  ell(g, x + 66 * s, y - 56 * s, 15 * s, 9 * s, body, 0.35); // head
  poly(g, [[x + 54 * s, y - 62 * s], [x + 58 * s, y - 74 * s], [x + 63 * s, y - 61 * s]], body); // ear
  circ(g, x + 68 * s, y - 58 * s, 2.4 * s, '#2a1a0c');
  arcStroke(g, x - 46 * s, y - 6 * s, 16 * s, 1.2, 2.9, body, 5 * s); // tail
  // saddle blanket over the hump, fringed
  poly(g, [[x - 26 * s, y - 30 * s], [x + 22 * s, y - 30 * s], [x + 28 * s, y + 8 * s], [x - 20 * s, y + 8 * s]], blanket);
  poly(g, [[x - 26 * s, y - 30 * s], [x + 22 * s, y - 30 * s], [x + 24 * s, y - 18 * s], [x - 24 * s, y - 18 * s]], 'rgba(255,240,200,0.55)');
  for (let i = 0; i < 6; i++) line(g, x + (-18 + i * 9) * s, y + 8 * s, x + (-18 + i * 9) * s, y + 16 * s, blanket, 3 * s);
}
function gownFigure(g, x, y, s, gown, skin = '#f0c8a8', hair = '#2e1c14') {
  poly(g, [[x - 34 * s, y + 118 * s], [x + 34 * s, y + 118 * s], [x + 13 * s, y + 18 * s], [x - 13 * s, y + 18 * s]], gown);
  poly(g, [[x - 34 * s, y + 118 * s], [x - 6 * s, y + 118 * s], [x - 4 * s, y + 20 * s], [x - 13 * s, y + 18 * s]], 'rgba(0,0,0,0.22)');
  ell(g, x, y + 8 * s, 15 * s, 19 * s, gown);               // bodice
  circ(g, x, y - 22 * s, 15 * s, skin);                     // head
  arcStroke(g, x, y - 26 * s, 15 * s, 3.3, 6.1, hair, 9 * s);
  circ(g, x, y - 40 * s, 8 * s, hair);                      // bun
  line(g, x - 12 * s, y + 14 * s, x - 30 * s, y + 52 * s, skin, 7 * s);
  line(g, x + 12 * s, y + 14 * s, x + 30 * s, y + 52 * s, skin, 7 * s);
}

// --- Case VII: Snowy Alpine Chapel ---
function paintAlpine(g, twin) {
  const rng = mulberry32(7707);
  rect(g, 0, 0, 460, 300, vGrad(g, 0, 300, [[0, '#7fa8cf'], [0.55, '#c9d9e8'], [1, '#f7d9b8']]));
  glow(g, 394, 74, 86, 'rgba(255,226,160,0.55)');
  circ(g, 394, 74, 30, twin.has('sun-orange') ? '#e86a1e' : '#fbe3a1');
  circ(g, 394, 74, 30, 'rgba(255,255,255,0.18)');
  // distant peaks with snow caps
  poly(g, [[-10, 300], [70, 150], [150, 300]], '#8aa3bd');
  poly(g, [[42, 196], [70, 150], [98, 196], [82, 186], [70, 200], [58, 186]], '#f4f8fc');
  poly(g, [[300, 300], [392, 138], [470, 300]], '#7d99b5');
  poly(g, [[362, 188], [392, 138], [422, 188], [404, 176], [392, 192], [380, 176]], '#f4f8fc');
  poly(g, [[110, 300], [196, 196], [282, 300]], '#a8bfd4');
  rect(g, 0, 296, 460, 164, vGrad(g, 296, 460, [[0, '#f7fafd'], [1, '#dde9f4']]));
  ell(g, 90, 430, 130, 26, 'rgba(183,205,228,0.5)'); ell(g, 380, 446, 120, 22, 'rgba(183,205,228,0.45)');
  // chapel
  rect(g, 138, 238, 116, 104, '#f6ecd8');
  poly(g, [[126, 244], [196, 192], [266, 244]], '#3c4a63');
  poly(g, [[126, 244], [196, 192], [266, 244], [252, 244], [196, 204], [140, 244]], '#f4f8fc');
  rect(g, 170, 104, 52, 238, '#efe0c4');
  rect(g, 170, 104, 8, 238, 'rgba(120,90,50,0.25)');
  poly(g, [[160, 108], [196, 56], [232, 108]], '#33415a');
  poly(g, [[176, 84], [196, 56], [216, 84], [196, 74]], '#f4f8fc');
  if (!twin.has('cross-gone')) { line(g, 196, 30, 196, 58, '#c9a24b', 5); line(g, 185, 42, 207, 42, '#c9a24b', 5); }
  // bell arch
  poly(g, [[184, 152], [184, 126], [196, 116], [208, 126], [208, 152]], '#2a2438');
  ell(g, 196, 140, 8, 10, '#c9a24b'); circ(g, 196, 152, 3.4, '#8a6a24');
  // rose window
  circ(g, 196, 196, 21, '#8a6a24');
  circ(g, 196, 196, 17, twin.has('rose-violet') ? '#7a3fa0' : '#f2b84b');
  for (let i = 0; i < 6; i++) { const a = i * 1.047; circ(g, 196 + Math.cos(a) * 10, 196 + Math.sin(a) * 10, 4.6, twin.has('rose-violet') ? '#c9a0e8' : '#fff0c8'); }
  circ(g, 196, 196, 4.6, '#a31f24');
  litWindow(g, 148, 272, 20, 34, true); litWindow(g, 224, 272, 20, 34, true);
  // arched door
  poly(g, [[178, 342], [178, 282], [196, 264], [214, 282], [214, 342]], twin.has('door-teal') ? '#14707a' : '#a31f24');
  line(g, 196, 272, 196, 342, 'rgba(0,0,0,0.3)', 3); circ(g, 206, 308, 3.6, '#e8c877');
  // cabin right
  rect(g, 292, 258, 92, 82, '#7a5230');
  for (let i = 0; i < 5; i++) line(g, 292, 274 + i * 16, 384, 274 + i * 16, 'rgba(40,22,10,0.45)', 3);
  poly(g, [[282, 262], [338, 220], [394, 262]], '#5a3d24');
  poly(g, [[282, 262], [338, 220], [394, 262], [380, 262], [338, 232], [296, 262]], '#f4f8fc');
  rect(g, 330, 206, 18, 34, '#6b6f78'); rect(g, 327, 200, 24, 8, '#f4f8fc');
  if (!twin.has('smoke-stopped')) {
    circ(g, 340, 188, 10, 'rgba(255,255,255,0.85)'); circ(g, 352, 168, 13, 'rgba(255,255,255,0.7)');
    circ(g, 368, 146, 16, 'rgba(255,255,255,0.5)');
  }
  litWindow(g, 306, 276, 30, 30, !twin.has('cabin-dark'));
  rect(g, 352, 284, 24, 56, '#4a3220'); circ(g, 370, 314, 3, '#e8c877');
  // pines
  if (!twin.has('pine-gone')) pineTree(g, 78, 348, 1.15);
  else ell(g, 78, 350, 40, 10, 'rgba(183,205,228,0.6)');
  pineTree(g, 28, 372, 0.8); pineTree(g, 124, 356, 0.62, '#26573f'); pineTree(g, 436, 366, 0.72);
  // fence + raven
  for (let i = 0; i < 4; i++) rect(g, 392 + i * 20, 262, 6, 44, '#6b4a2c');
  line(g, 390, 276, 456, 272, '#6b4a2c', 5); line(g, 390, 294, 456, 290, '#6b4a2c', 5);
  if (twin.has('raven')) {
    ell(g, 416, 250, 15, 10, '#1c1c26', -0.3); circ(g, 430, 242, 7.5, '#1c1c26');
    poly(g, [[436, 240], [448, 244], [436, 248]], '#3a3a46'); circ(g, 432, 240, 1.8, '#ffd75e');
    poly(g, [[404, 254], [388, 266], [406, 262]], '#1c1c26');
  }
  // snowman
  ell(g, 356, 392, 28, 24, '#ffffff'); circ(g, 356, 350, 19, '#ffffff');
  ell(g, 356, 366, 20, 7, twin.has('scarf-green') ? '#1e8a4c' : '#c93a3a');
  rect(g, 366, 366, 10, 26, twin.has('scarf-green') ? '#1e8a4c' : '#c93a3a');
  rect(g, 340, 322, 32, 6, '#2a2438'); rect(g, 346, 300, 20, 24, '#2a2438');
  circ(g, 350, 348, 2.6, '#2a2438'); circ(g, 362, 348, 2.6, '#2a2438');
  poly(g, [[356, 352], [372, 356], [356, 358]], '#e86a1e');
  line(g, 332, 384, 306, 366, '#5a3d24', 4); line(g, 380, 384, 404, 368, '#5a3d24', 4);
  // frozen pond
  ell(g, 250, 416, 98, 27, '#bcd9ea'); ell(g, 250, 412, 84, 20, '#d3e9f4');
  if (twin.has('pond-crack')) {
    line(g, 196, 416, 250, 408, '#ffffff', 3.4); line(g, 250, 408, 306, 418, '#ffffff', 3.4);
    line(g, 250, 408, 238, 428, '#ffffff', 3); line(g, 250, 408, 272, 396, '#ffffff', 3);
  }
  // sled
  if (twin.has('sled')) {
    line(g, 76, 420, 146, 420, '#8a2a2a', 5); arcStroke(g, 146, 412, 9, -1.4, 1.4, '#8a2a2a', 5);
    for (let i = 0; i < 4; i++) rect(g, 82 + i * 16, 398, 11, 8, '#c93a3a');
    line(g, 86, 406, 86, 420, '#8a2a2a', 4); line(g, 132, 406, 132, 420, '#8a2a2a', 4);
    rect(g, 92, 386, 34, 12, '#a31f24');
  }
  for (let i = 0; i < 70; i++) { g.globalAlpha = rngRange(rng, 0.35, 0.9); circ(g, rng() * 460, rng() * 440, rngRange(rng, 1.2, 2.6), '#ffffff'); }
  g.globalAlpha = 1;
  finishPainting(g, rng);
}

// --- Case VIII: Desert Caravan at Noon (cover scene) ---
function paintDesert(g, twin) {
  const rng = mulberry32(8808);
  rect(g, 0, 0, 460, 270, vGrad(g, 0, 270, [[0, '#5ec8e0'], [0.6, '#b8e8ee'], [1, '#fdeec9']]));
  glow(g, 84, 80, 104, 'rgba(255,240,190,0.65)');
  for (let i = 0; i < 12; i++) { const a = i * 0.5236;
    line(g, 84 + Math.cos(a) * 46, 80 + Math.sin(a) * 46, 84 + Math.cos(a) * 60, 80 + Math.sin(a) * 60,
      twin.has('sun-crimson') ? '#c93a3a' : '#f2b84b', 6); }
  circ(g, 84, 80, 38, twin.has('sun-crimson') ? '#c93a3a' : '#ffd75e');
  circ(g, 84, 80, 30, twin.has('sun-crimson') ? '#e05a4a' : '#ffe89a');
  gull(g, 196, 62, 13, '#3a6a7a'); gull(g, 398, 52, 11, '#3a6a7a');
  if (twin.has('vulture')) {
    arcStroke(g, 276, 92, 26, 3.6, 5.8, '#2a2438', 7); arcStroke(g, 324, 92, 26, 3.6, 5.8, '#2a2438', 7);
    ell(g, 300, 88, 13, 7, '#2a2438'); circ(g, 314, 84, 5, '#c9a24b');
  }
  // dunes
  poly(g, [[0, 262], [120, 222], [260, 254], [380, 226], [460, 252], [460, 460], [0, 460]], '#eec27a');
  poly(g, [[0, 316], [150, 272], [300, 308], [460, 282], [460, 460], [0, 460]], '#e8a54b');
  poly(g, [[0, 392], [170, 348], [330, 384], [460, 360], [460, 460], [0, 460]], '#d98a35');
  for (let i = 0; i < 40; i++) { g.globalAlpha = rngRange(rng, 0.12, 0.3);
    ell(g, rng() * 460, rngRange(rng, 300, 450), rngRange(rng, 14, 44), 3, '#fff0c8'); }
  g.globalAlpha = 1;
  // tent right
  poly(g, [[352, 336], [408, 238], [456, 336]], '#f2e3c2');
  poly(g, [[352, 336], [408, 238], [408, 336]], 'rgba(180,120,60,0.35)');
  poly(g, [[390, 336], [408, 282], [426, 336]], '#4a3220');
  line(g, 408, 238, 408, 192, '#5a3d24', 4);
  poly(g, [[408, 192], [442, 200], [408, 212]], twin.has('tent-flag') ? '#1e8a4c' : '#7a3fa0');
  // oasis palms
  line(g, 58, 392, 66, 200, '#7a5230', 11);
  if (!twin.has('fronds-gone')) {
    for (const a of [-2.9, -2.3, -1.7, -1.1, -0.5, 0.1])
      arcStroke(g, 66 + Math.cos(a) * 34, 196 + Math.sin(a) * 20, 36, a + 2.6, a + 3.9, '#1e8a4c', 7);
    circ(g, 60, 202, 7, '#8a5a20'); circ(g, 74, 204, 7, '#8a5a20');
  } else {
    line(g, 66, 200, 52, 182, '#8a6a3a', 5); line(g, 66, 200, 80, 184, '#8a6a3a', 5);
  }
  line(g, 138, 396, 146, 300, '#7a5230', 8);
  for (const a of [-2.7, -2.0, -1.3, -0.6])
    arcStroke(g, 146 + Math.cos(a) * 24, 296 + Math.sin(a) * 14, 26, a + 2.6, a + 3.9, '#27a35c', 6);
  // caravan shadows then camels (back to front)
  if (!twin.has('camel-gone')) { ell(g, 342, 388, 52, 10, 'rgba(120,64,20,0.4)'); camel(g, 336, 306, 0.88, '#7a4a28', '#7a3fa0'); }
  if (!twin.has('shadow-gone')) ell(g, 128, 398, 54, 10, 'rgba(120,64,20,0.45)');
  camel(g, 124, 322, 0.92, '#8a5a30', '#14707a');
  ell(g, 232, 392, 62, 11, 'rgba(120,64,20,0.45)');
  camel(g, 228, 290, 1.12, '#6b4226', twin.has('blanket-turquoise') ? '#12b5a5' : '#c93a3a');
  // rider on the lead camel
  const robe = twin.has('robe-magenta') ? '#d12a8a' : '#f6ecd8';
  poly(g, [[212, 252], [248, 252], [240, 204], [220, 204]], robe);
  line(g, 222, 214, 204, 238, robe, 9); line(g, 238, 214, 256, 234, robe, 9);
  circ(g, 230, 192, 13, '#a06a42');
  arcStroke(g, 230, 188, 14, 3.2, 6.2, '#f6ecd8', 9); circ(g, 230, 176, 7, '#f6ecd8');
  line(g, 256, 234, 292, 244, '#4a3220', 3); // reins toward camel head
  // oasis pool
  ell(g, 88, 414, 66, 21, twin.has('pool-dry') ? '#c9762a' : '#1e9ab5');
  if (!twin.has('pool-dry')) { ell(g, 76, 409, 38, 11, '#7fd4e8'); ell(g, 104, 418, 24, 7, 'rgba(255,255,255,0.6)'); }
  else { line(g, 52, 414, 88, 408, '#8a4a20', 3); line(g, 88, 408, 124, 416, '#8a4a20', 3); }
  for (const gx of [24, 150, 168]) for (let i = -1; i <= 1; i++)
    line(g, gx, 424, gx + i * 8, 402, '#1e8a4c', 4);
  // clay jug
  if (twin.has('jug')) {
    ell(g, 196, 420, 17, 20, '#b5562e'); rect(g, 189, 396, 14, 12, '#b5562e');
    ell(g, 196, 396, 11, 4.5, '#8a3d1e'); arcStroke(g, 180, 412, 10, 1.2, 4.4, '#8a3d1e', 5);
    ell(g, 188, 414, 5, 12, 'rgba(255,220,180,0.5)');
  }
  // crates
  for (const [cx, cy] of [[288, 404], [324, 404], [306, 372]]) {
    rect(g, cx - 17, cy - 16, 34, 32, '#a8763e'); rect(g, cx - 17, cy - 16, 34, 32, 'rgba(0,0,0,0)');
    g.strokeStyle = '#6b4a2c'; g.lineWidth = 3; g.strokeRect(cx - 17, cy - 16, 34, 32);
    line(g, cx - 17, cy - 16, cx + 17, cy + 16, '#6b4a2c', 2.4); line(g, cx + 17, cy - 16, cx - 17, cy + 16, '#6b4a2c', 2.4);
  }
  if (twin.has('extra-crate')) {
    rect(g, 289, 324, 34, 32, '#b98a4a'); g.strokeStyle = '#6b4a2c'; g.lineWidth = 3; g.strokeRect(289, 324, 34, 32);
    line(g, 289, 324, 323, 356, '#6b4a2c', 2.4); line(g, 323, 324, 289, 356, '#6b4a2c', 2.4);
  }
  finishPainting(g, rng);
}

// --- Case IX: The Sunken Bell Reef ---
function paintReef(g, twin) {
  const rng = mulberry32(9909);
  rect(g, 0, 0, 460, 460, vGrad(g, 0, 460, [[0, '#2a9ab5'], [0.4, '#0e6b7a'], [1, '#083d52']]));
  for (const rx of [60, 170, 300, 400]) poly(g, [[rx, 0], [rx + 44, 0], [rx + 96, 460], [rx + 10, 460]], 'rgba(255,246,200,0.10)');
  poly(g, [[0, 400], [120, 382], [260, 396], [380, 384], [460, 398], [460, 460], [0, 460]], '#d9c08a');
  for (let i = 0; i < 26; i++) { g.globalAlpha = rngRange(rng, 0.15, 0.35);
    ell(g, rng() * 460, rngRange(rng, 404, 452), rngRange(rng, 10, 30), 2.6, '#fff3d0'); }
  g.globalAlpha = 1;
  // wreck hull + tilted mast behind the bell
  poly(g, [[96, 392], [130, 322], [330, 322], [368, 392], [320, 408], [140, 408]], '#4a3220');
  for (let i = 0; i < 4; i++) line(g, 120 + i * 8, 344 + i * 16, 348 - i * 6, 344 + i * 16, 'rgba(0,0,0,0.4)', 4);
  line(g, 300, 330, 352, 168, '#5a3d24', 9); line(g, 322, 250, 386, 222, '#5a3d24', 6);
  poly(g, [[352, 168], [398, 196], [366, 238], [340, 210]], 'rgba(240,230,210,0.75)');
  circ(g, 150, 362, 13, '#2a1c14'); circ(g, 150, 362, 13, 'rgba(0,0,0,0)');
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 4; g.beginPath(); g.arc(150, 362, 13, 0, 6.2832); g.stroke();
  if (twin.has('eel')) {
    arcStroke(g, 150, 330, 26, 2.8, 5.6, '#2e8a5e', 13);
    ell(g, 176, 306, 14, 9, '#2e8a5e', -0.5); circ(g, 184, 302, 3, '#ffd75e');
    poly(g, [[188, 308], [198, 312], [187, 314]], '#1e5c3e');
  }
  // the great bell
  line(g, 230, 168, 316, 222, '#8a6a3a', 4);
  circ(g, 230, 176, 11, 'rgba(0,0,0,0)'); g.strokeStyle = twin.has('bell-green') ? '#2e8a5e' : '#8a6a24';
  g.lineWidth = 7; g.beginPath(); g.arc(230, 180, 11, 0, 6.2832); g.stroke();
  const bell = twin.has('bell-green') ? '#2e9a6a' : '#c9973a';
  poly(g, [[196, 196], [264, 196], [282, 300], [178, 300]], bell);
  arcStroke(g, 230, 198, 34, 3.14, 6.28, bell, 30);
  ell(g, 230, 302, 54, 13, twin.has('bell-green') ? '#1e7a4c' : '#a87a28');
  ell(g, 230, 300, 44, 9, '#3a2a10');
  circ(g, 230, 316, 11, twin.has('bell-green') ? '#1e7a4c' : '#8a6a24');
  ell(g, 208, 238, 11, 34, 'rgba(255,246,200,0.45)', 0.18);
  line(g, 186, 272, 274, 272, 'rgba(0,0,0,0.28)', 5);
  if (!twin.has('bubbles-gone')) {
    for (const [bx, by, br] of [[222, 150, 7], [240, 128, 9], [224, 104, 6], [242, 82, 8], [228, 58, 5]]) {
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2.6;
      g.beginPath(); g.arc(bx, by, br, 0, 6.2832); g.stroke();
      circ(g, bx - br * 0.35, by - br * 0.35, br * 0.28, 'rgba(255,255,255,0.95)');
    }
  }
  // turtle (flips direction in the twin)
  const td = twin.has('turtle-flip') ? -1 : 1;
  ell(g, 96 - 34 * td, 122, 16, 8, '#3a8a5e', 0.6 * td); ell(g, 96 + 30 * td, 126, 15, 8, '#3a8a5e', -0.5 * td);
  ell(g, 96, 110, 42, 26, '#2e7a4c'); ell(g, 96, 104, 34, 20, '#57a86a');
  for (const [px, py] of [[78, 100], [98, 94], [116, 102], [88, 114], [108, 114]])
    poly(g, [[px - 9, py], [px, py - 8], [px + 9, py], [px, py + 8]], '#2e7a4c');
  circ(g, 96 + 48 * td, 104, 11, '#57a86a'); circ(g, 96 + 52 * td, 101, 2.6, '#123524');
  // fish school + great fish
  for (const [fx, fy, fs] of [[300, 150, 1], [336, 168, 0.8], [272, 176, 0.7], [150, 196, 0.8], [118, 220, 0.65]]) {
    ell(g, fx, fy, 15 * fs, 7 * fs, '#f2b84b'); poly(g, [[fx - 14 * fs, fy], [fx - 26 * fs, fy - 8 * fs], [fx - 26 * fs, fy + 8 * fs]], '#e8862e');
    circ(g, fx + 8 * fs, fy - 1, 2, '#123524');
  }
  if (twin.has('great-fish')) {
    ell(g, 356, 96, 44, 21, '#e86a4a'); poly(g, [[316, 96], [288, 74], [288, 118]], '#c94a2e');
    poly(g, [[352, 78], [368, 60], [378, 80]], '#c94a2e');
    line(g, 382, 80, 382, 112, 'rgba(0,0,0,0.3)', 4); circ(g, 390, 92, 4, '#123524');
    ell(g, 344, 92, 16, 8, 'rgba(255,220,180,0.5)', -0.3);
  }
  // jellyfish
  const jelly = twin.has('jelly-blue') ? '#3a7bd5' : '#e87ab0';
  arcStroke(g, 392, 196, 26, 3.14, 6.28, jelly, 30);
  ell(g, 392, 196, 27, 8, jelly);
  for (let i = -2; i <= 2; i++) arcStroke(g, 392 + i * 11, 228, 12, 3.6, 5.9, jelly, 5);
  circ(g, 382, 186, 4, 'rgba(255,255,255,0.7)'); circ(g, 402, 190, 3, 'rgba(255,255,255,0.6)');
  // corals + kelp
  if (!twin.has('coral-gone')) {
    for (const [cx, cy, ch] of [[58, 352, 74], [36, 362, 48], [82, 364, 54]]) {
      line(g, cx, cy, cx, cy - ch, '#e87a9a', 13);
      line(g, cx, cy - ch * 0.55, cx - 18, cy - ch * 0.85, '#e87a9a', 9);
      line(g, cx, cy - ch * 0.7, cx + 17, cy - ch * 0.98, '#f29ab5', 9);
      circ(g, cx, cy - ch, 8, '#f7b8cc');
    }
  }
  for (const [cx, cy] of [[428, 372], [404, 384]]) {
    line(g, cx, cy, cx, cy - 44, '#e8862e', 11);
    line(g, cx, cy - 26, cx - 15, cy - 48, '#e8862e', 8); circ(g, cx, cy - 46, 7, '#f2a65a');
  }
  const kelp = twin.has('kelp-orange') ? '#e8862e' : '#1e9a5c';
  for (const kx of [424, 440]) {
    g.strokeStyle = kelp; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath();
    g.moveTo(kx, 392); g.bezierCurveTo(kx - 18, 330, kx + 16, 280, kx - 6, 216); g.stroke();
    ell(g, kx - 12, 300, 13, 6, kelp, -0.7); ell(g, kx + 10, 256, 13, 6, kelp, 0.7);
  }
  for (const kx of [18, 34]) {
    g.strokeStyle = '#177a4c'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
    g.moveTo(kx, 410); g.bezierCurveTo(kx + 14, 360, kx - 10, 320, kx + 6, 272); g.stroke();
  }
  // treasure chest
  rect(g, 72, 392, 76, 42, '#6b4226');
  line(g, 72, 406, 148, 406, 'rgba(0,0,0,0.4)', 4);
  rect(g, 102, 392, 16, 42, '#c9a24b');
  if (!twin.has('chest-shut')) {
    poly(g, [[72, 392], [58, 348], [128, 338], [148, 392]], '#7a4a28');
    glow(g, 110, 388, 44, 'rgba(255,215,94,0.65)');
    for (const [cx, cy] of [[88, 390], [104, 384], [122, 390], [96, 396], [116, 396]]) circ(g, cx, cy, 8, '#ffd75e');
  } else {
    poly(g, [[72, 392], [80, 366], [140, 366], [148, 392]], '#7a4a28');
    rect(g, 102, 366, 16, 26, '#c9a24b'); circ(g, 110, 398, 7, '#8a6a24');
  }
  // octopus
  const octo = twin.has('octopus-red') ? '#d13a2e' : '#8a4fa0';
  arcStroke(g, 356, 380, 30, 3.14, 6.28, octo, 34);
  ell(g, 356, 382, 31, 12, octo);
  for (let i = -2; i <= 2; i++) arcStroke(g, 356 + i * 15, 404, 13, 3.4, 6.0, octo, 9);
  circ(g, 344, 372, 6, '#ffffff'); circ(g, 368, 372, 6, '#ffffff');
  circ(g, 344, 372, 3, '#123524'); circ(g, 368, 372, 3, '#123524');
  circ(g, 340, 352, 5, 'rgba(255,255,255,0.45)'); circ(g, 366, 346, 4, 'rgba(255,255,255,0.4)');
  // starfish + clam
  const starC = twin.has('starfish-purple') ? '#8a4fa0' : '#e8862e';
  g.fillStyle = starC; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rad = i % 2 ? 11 : 26;
    const px = 216 + Math.cos(a) * rad, py = 424 + Math.sin(a) * rad; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fill();
  for (const [px, py] of [[216, 410], [202, 426], [230, 426], [216, 424]]) circ(g, px, py, 3, 'rgba(255,240,210,0.8)');
  ell(g, 282, 436, 30, 13, '#c9a0b5');
  poly(g, [[254, 432], [282, 398], [310, 432]], '#e8c4d4');
  for (let i = -2; i <= 2; i++) line(g, 282, 430, 282 + i * 13, 406, 'rgba(160,100,130,0.6)', 3);
  if (twin.has('pearl')) { glow(g, 282, 424, 26, 'rgba(255,255,255,0.7)'); circ(g, 282, 424, 10, '#ffffff'); circ(g, 278, 420, 3.4, '#d8e8f0'); }
  for (let i = 0; i < 34; i++) { g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.6;
    g.beginPath(); g.arc(rng() * 460, rng() * 420, rngRange(rng, 1.6, 4), 0, 6.2832); g.stroke(); }
  finishPainting(g, rng);
}

// --- Case X: The Autumn Library ---
function paintLibrary(g, twin) {
  const rng = mulberry32(1010);
  rect(g, 0, 0, 460, 400, vGrad(g, 0, 400, [[0, '#5a4a2c'], [1, '#3e3a22']]));
  rect(g, 0, 396, 460, 64, '#4a3220');
  for (let i = 0; i < 7; i++) line(g, 0, 404 + i * 9, 460, 404 + i * 9, 'rgba(0,0,0,0.35)', 2.4);
  // arched window + autumn tree
  poly(g, [[176, 306], [176, 130], [230, 72], [284, 130], [284, 306]], '#f2c98a');
  poly(g, [[176, 306], [176, 130], [230, 72], [284, 130], [284, 306]], 'rgba(0,0,0,0)');
  g.save(); g.beginPath();
  g.moveTo(176, 306); g.lineTo(176, 130); g.quadraticCurveTo(230, 66, 284, 130); g.lineTo(284, 306); g.closePath(); g.clip();
  rect(g, 170, 60, 120, 250, vGrad(g, 60, 310, [[0, '#f7d9a8'], [1, '#e8a54b']]));
  poly(g, [[170, 306], [220, 262], [290, 306]], '#8a6a34');
  line(g, 230, 306, 230, 216, '#4a3220', 13);
  line(g, 230, 244, 198, 206, '#4a3220', 8); line(g, 230, 236, 264, 200, '#4a3220', 8);
  const leaf = twin.has('tree-green') ? ['#2e8a4c', '#57a86a', '#1e7a3e'] : ['#e8862e', '#c94a2e', '#f2b84b'];
  for (const [cx, cy, cr, ci] of [[230, 168, 42, 0], [196, 196, 30, 1], [264, 194, 30, 2], [214, 146, 28, 2], [250, 148, 27, 1], [230, 204, 30, 0]])
    circ(g, cx, cy, cr, leaf[ci]);
  for (let i = 0; i < 22; i++) circ(g, rngRange(rng, 182, 280), rngRange(rng, 120, 300), rngRange(rng, 2.4, 4.6), leaf[i % 3]);
  g.restore();
  g.strokeStyle = '#2e2013'; g.lineWidth = 9; g.beginPath();
  g.moveTo(176, 306); g.lineTo(176, 130); g.quadraticCurveTo(230, 66, 284, 130); g.lineTo(284, 306); g.stroke();
  line(g, 230, 84, 230, 306, '#2e2013', 6); line(g, 176, 196, 284, 196, '#2e2013', 6);
  // wall clock above the window
  circ(g, 230, 44, 27, '#2e2013'); circ(g, 230, 44, 22, '#f3e7c8');
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; circ(g, 230 + Math.cos(a) * 17, 44 + Math.sin(a) * 17, 1.8, '#5a4a30'); }
  if (!twin.has('clock-hands')) { line(g, 230, 44, 230, 28, '#22303a', 4); line(g, 230, 44, 243, 50, '#22303a', 4); }
  circ(g, 230, 44, 3.4, '#a31f24');
  // bookshelves
  const spineCols = ['#a31f24', '#14707a', '#c9973a', '#3e6b34', '#7a3fa0', '#b5562e', '#2a4a7a'];
  function shelf(x, tealRow) {
    rect(g, x, 56, 104, 344, '#33241a');
    for (let row = 0; row < 5; row++) {
      const sy = 66 + row * 68;
      let bx = x + 8;
      while (bx < x + 88) {
        const bw = rngRange(rng, 9, 15);
        const col = (tealRow && row === 1) ? '#12a5a5' : spineCols[Math.floor(rng() * spineCols.length)];
        rect(g, bx, sy + rngRange(rng, 0, 5), bw, 52, col);
        rect(g, bx + 2, sy + 8, bw - 4, 4, 'rgba(255,240,200,0.5)');
        bx += bw + 2;
      }
      rect(g, x + 4, sy + 56, 96, 7, '#4a3220');
    }
  }
  shelf(14, twin.has('shelf-teal'));
  shelf(342, false);
  // owl on the right shelf
  if (!twin.has('owl-gone')) {
    ell(g, 394, 146, 19, 25, '#8a6a42'); ell(g, 394, 152, 13, 17, '#d9c49c');
    circ(g, 386, 132, 7.5, '#ffffff'); circ(g, 402, 132, 7.5, '#ffffff');
    circ(g, 386, 132, 3.6, '#22303a'); circ(g, 402, 132, 3.6, '#22303a');
    poly(g, [[390, 140], [398, 140], [394, 147]], '#e8862e');
    poly(g, [[378, 120], [384, 106], [390, 120]], '#8a6a42'); poly(g, [[398, 120], [404, 106], [410, 120]], '#8a6a42');
  }
  // ladder (moves to the other shelf in the twin)
  const lx = twin.has('ladder-moved') ? 372 : 88;
  line(g, lx - 20, 396, lx - 6, 120, '#8a6a3a', 7); line(g, lx + 20, 396, lx + 34, 120, '#8a6a3a', 7);
  for (let i = 0; i < 8; i++) { const t = i / 7; line(g, lx - 20 + 14 * t, 380 - 244 * t, lx + 20 + 14 * t, 380 - 244 * t, '#a87a42', 5); }
  // rug
  ell(g, 240, 432, 168, 27, twin.has('rug-blue') ? '#2a4a9a' : '#a31f24');
  ell(g, 240, 432, 140, 20, twin.has('rug-blue') ? '#3a62b5' : '#c93a3a');
  ell(g, 240, 432, 104, 13, 'rgba(243,231,200,0.35)');
  // table
  rect(g, 140, 344, 186, 13, '#5a3d24');
  rect(g, 152, 357, 11, 42, '#4a3220'); rect(g, 304, 357, 11, 42, '#4a3220');
  // candelabra
  line(g, 158, 344, 158, 318, '#c9a24b', 6);
  for (const cx of [142, 158, 174]) {
    rect(g, cx - 4, 300, 8, 20, '#f3e7c8');
    if (!twin.has('candles-out')) { glow(g, cx, 292, 17, 'rgba(255,214,140,0.75)'); ell(g, cx, 292, 4.6, 8, '#ffb84b'); }
  }
  // open book + stack
  poly(g, [[196, 344], [222, 336], [222, 348], [196, 352]], '#f3e7c8');
  poly(g, [[248, 344], [222, 336], [222, 348], [248, 352]], '#efe0ba');
  const stackCols = ['#a31f24', '#14707a', '#c9973a', '#3e6b34'];
  const nBooks = twin.has('extra-book') ? 4 : 3;
  for (let i = 0; i < nBooks; i++) rect(g, 254 - i * 3, 332 - i * 13, 46, 12, stackCols[i]);
  // teapot
  if (twin.has('teapot')) {
    ell(g, 286, 330, 19, 14, '#14707a'); circ(g, 286, 315, 6, '#0e5560');
    poly(g, [[268, 326], [254, 316], [266, 338]], '#14707a');
    arcStroke(g, 306, 328, 10, -1.2, 1.2, '#0e5560', 5);
    ell(g, 280, 326, 6, 8, 'rgba(255,255,255,0.45)');
  }
  // globe
  line(g, 372, 344, 372, 322, '#5a3d24', 7); ell(g, 372, 348, 22, 6, '#5a3d24');
  circ(g, 372, 292, 31, twin.has('globe-red') ? '#c93a3a' : '#2a7ab5');
  ell(g, 358, 280, 13, 9, '#57a86a', 0.5); ell(g, 386, 300, 11, 8, '#57a86a', -0.4); ell(g, 378, 272, 8, 6, '#8ac47a', 0.3);
  arcStroke(g, 372, 292, 36, -0.6, 2.4, '#c9a24b', 4);
  // armchair
  const chair = twin.has('armchair-purple') ? '#7a3fa0' : '#2e6b4c';
  rect(g, 44, 336, 72, 66, chair); ell(g, 80, 340, 37, 17, chair);
  rect(g, 36, 372, 20, 34, chair); rect(g, 104, 372, 20, 34, chair);
  rect(g, 56, 380, 48, 20, 'rgba(255,255,255,0.18)');
  circ(g, 80, 362, 5, '#c9a24b');
  // cat curled on the rug
  const cat = twin.has('cat-black') ? '#23232c' : '#e8862e';
  ell(g, 168, 422, 30, 15, cat); circ(g, 144, 414, 13, cat);
  poly(g, [[135, 406], [138, 394], [145, 404]], cat); poly(g, [[147, 404], [154, 394], [156, 406]], cat);
  arcStroke(g, 194, 420, 14, 3.4, 5.9, cat, 7);
  if (!twin.has('cat-black')) for (const sx of [160, 176, 190]) line(g, sx, 410, sx - 3, 424, '#b55a1e', 4);
  arcStroke(g, 140, 414, 5, 3.5, 5.9, '#5a3d24', 2.4);
  finishPainting(g, rng);
}

// --- Case XI: Rainy Bakery Street ---
function paintBakery(g, twin) {
  const rng = mulberry32(1111);
  rect(g, 0, 0, 460, 360, vGrad(g, 0, 360, [[0, '#8a7f8d'], [0.6, '#b59a9a'], [1, '#c9a3a0']]));
  // side buildings
  rect(g, 0, 84, 116, 276, '#7a5a5e'); rect(g, 344, 72, 116, 288, '#6e5a6e');
  for (let i = 0; i < 6; i++) line(g, 0, 120 + i * 42, 116, 120 + i * 42, 'rgba(0,0,0,0.18)', 3);
  for (let i = 0; i < 6; i++) line(g, 344, 110 + i * 42, 460, 110 + i * 42, 'rgba(0,0,0,0.18)', 3);
  litWindow(g, 22, 116, 30, 44, true, '#3a2c30'); litWindow(g, 66, 116, 30, 44, false, '#3a2c30');
  litWindow(g, 22, 196, 30, 44, false, '#3a2c30');
  litWindow(g, 390, 108, 30, 44, true, '#3a2c30');
  litWindow(g, 390, 152, 30, 44, twin.has('window-lit'), '#3a2c30');
  // flower box under the right window
  rect(g, 388, 240, 66, 16, '#4a3220');
  for (let i = 0; i < 7; i++) { circ(g, 396 + i * 9, 236, 7, twin.has('blooms-white') ? '#ffffff' : '#e87a9a');
    circ(g, 396 + i * 9, 244, 5.4, '#2e7a4c'); }
  // bakery facade
  rect(g, 124, 60, 212, 300, '#f2ddc4');
  rect(g, 124, 60, 212, 14, '#a31f24');
  // sign with a great croissant
  rr2(g, 148, 82, 164, 52, 10, '#4a3220');
  const crois = twin.has('sign-green') ? '#57a86a' : '#e8a54b';
  arcStroke(g, 230, 96, 26, 0.5, 2.7, crois, 17);
  ell(g, 230, 104, 15, 11, crois);
  for (const sx of [212, 230, 248]) line(g, sx, 92, sx - 4, 112, 'rgba(120,64,20,0.55)', 3.4);
  circ(g, 168, 108, 5, '#ffd75e'); circ(g, 292, 108, 5, '#ffd75e');
  // striped awning
  const stripe = twin.has('awning-teal') ? '#12a5a5' : '#c94a5e';
  for (let i = 0; i < 8; i++) {
    poly(g, [[132 + i * 25, 168], [157 + i * 25, 168], [162 + i * 25, 208], [128 + i * 25, 208]], i % 2 ? '#f6ecd8' : stripe);
    ell(g, 145 + i * 25, 210, 13, 8, i % 2 ? '#f6ecd8' : stripe);
  }
  // glowing window with bread + cat
  rect(g, 140, 226, 122, 104, '#3a2c30');
  rect(g, 146, 232, 110, 92, vGrad(g, 232, 324, [[0, '#ffd98a'], [1, '#e8a54b']]));
  rect(g, 146, 282, 110, 6, '#8a5a30');
  for (const [lx, ly] of [[162, 270], [190, 270], [218, 270], [176, 306], [204, 306], [232, 306]]) {
    ell(g, lx, ly, 13, 8, '#c9762a'); line(g, lx - 6, ly - 4, lx + 6, ly - 4, '#f2c98a', 3);
  }
  if (twin.has('giant-loaf')) { ell(g, 172, 256, 26, 17, '#b5562e'); line(g, 156, 248, 188, 248, '#f2c98a', 5); line(g, 160, 258, 184, 258, '#f2c98a', 4); }
  if (!twin.has('window-cat')) {
    ell(g, 232, 306, 17, 20, '#2a2438'); circ(g, 232, 280, 12, '#2a2438');
    poly(g, [[223, 272], [226, 260], [232, 270]], '#2a2438'); poly(g, [[234, 270], [240, 260], [242, 272]], '#2a2438');
    circ(g, 228, 280, 2.2, '#ffd75e'); circ(g, 237, 280, 2.2, '#ffd75e');
    arcStroke(g, 248, 314, 12, 3.6, 5.8, '#2a2438', 6);
  }
  // door
  rect(g, 274, 232, 44, 128, twin.has('door-blue') ? '#2a62b5' : '#a31f24');
  rect(g, 282, 244, 28, 44, '#ffd98a'); line(g, 296, 244, 296, 288, '#3a2c30', 3);
  circ(g, 310, 308, 4, '#e8c877');
  // bunting across the street
  g.strokeStyle = '#4a3a42'; g.lineWidth = 2.6; g.beginPath();
  g.moveTo(0, 118); g.quadraticCurveTo(70, 158, 140, 128); g.stroke();
  const flagCols = ['#c94a5e', '#f2b84b', '#12a5a5', '#7a3fa0', '#e8862e'];
  for (let i = 0; i < 5; i++) {
    if (i === 2 && twin.has('bunting-flag')) continue;
    const fx = 16 + i * 27, fy = 128 + Math.sin(i * 0.9) * 12;
    poly(g, [[fx, fy], [fx + 20, fy + 3], [fx + 10, fy + 24]], flagCols[i]);
  }
  // wet street + puddles
  rect(g, 0, 360, 460, 100, vGrad(g, 360, 460, [[0, '#5e5a6e'], [1, '#3e3c4c']]));
  for (let i = 0; i < 30; i++) { g.globalAlpha = rngRange(rng, 0.1, 0.3);
    ell(g, rng() * 460, rngRange(rng, 368, 452), rngRange(rng, 12, 40), 3, '#c9d4e8'); }
  g.globalAlpha = 1;
  ell(g, 230, 422, 86, 17, '#7a86a0');
  if (!twin.has('reflection-gone')) {
    for (let i = 0; i < 6; i++) rect(g, 168 + i * 21, 414, 12, 15, i % 2 ? 'rgba(246,236,216,0.75)' : (twin.has('awning-teal') ? 'rgba(18,165,165,0.8)' : 'rgba(201,74,94,0.8)'));
    ell(g, 230, 422, 60, 6, 'rgba(255,217,138,0.5)');
  }
  ell(g, 84, 440, 52, 11, '#6e7a94'); ell(g, 392, 446, 56, 11, '#6e7a94');
  // umbrella figures
  function figure(x, coat, umbrella) {
    poly(g, [[x - 17, 392], [x + 17, 392], [x + 10, 322], [x - 10, 322]], coat);
    circ(g, x, 310, 12, '#f0c8a8');
    line(g, x - 8, 392, x - 10, 420, '#2a2438', 7); line(g, x + 8, 392, x + 12, 420, '#2a2438', 7);
    if (umbrella) {
      arcStroke(g, x, 296, 44, 3.14, 6.28, umbrella, 30);
      ell(g, x, 296, 45, 8, umbrella);
      line(g, x, 254, x, 330, '#2a2438', 4);
    }
  }
  figure(104, '#7a3fa0', twin.has('umbrella-yellow') ? '#ffd75e' : '#c93a3a');
  figure(360, '#2a4a7a', twin.has('umbrella-gone') ? null : '#2e6b8a');
  if (twin.has('umbrella-gone')) arcStroke(g, 360, 306, 12, 3.3, 6.1, '#4a3220', 8);
  // bicycle
  if (!twin.has('bicycle-gone')) {
    for (const wx of [112, 168]) { g.strokeStyle = '#22303a'; g.lineWidth = 4.4;
      g.beginPath(); g.arc(wx, 414, 19, 0, 6.2832); g.stroke(); circ(g, wx, 414, 3.4, '#c9a24b'); }
    line(g, 112, 414, 140, 384, '#a31f24', 5); line(g, 140, 384, 168, 414, '#a31f24', 5);
    line(g, 112, 414, 168, 414, '#a31f24', 4); line(g, 140, 384, 136, 414, '#a31f24', 4);
    line(g, 162, 380, 168, 414, '#22303a', 4.4); line(g, 152, 378, 172, 378, '#22303a', 4.4);
    rect(g, 128, 376, 22, 7, '#5a3d24');
  }
  // pigeons
  function pigeon(x, y) {
    ell(g, x, y, 13, 9, '#8a93a8', -0.2); circ(g, x + 12, y - 7, 6, '#5e6a86');
    poly(g, [[x - 12, y], [x - 24, y - 5], [x - 22, y + 5]], '#5e6a86');
    circ(g, x + 14, y - 8, 1.8, '#ffd75e'); line(g, x, y + 8, x, y + 15, '#c94a5e', 3);
  }
  pigeon(384, 420); pigeon(424, 428);
  if (twin.has('pigeon')) pigeon(402, 402);
  // rain
  g.strokeStyle = 'rgba(230,238,250,0.55)'; g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < 90; i++) { const rx = rng() * 470, ry = rng() * 440;
    g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 5, ry + 15); g.stroke(); }
  finishPainting(g, rng);
}
function rr2(g, x, y, w, h, r, fill) { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }

// --- Case XII: The Mirror Gallery (finale) ---
function paintMirror(g, twin) {
  const rng = mulberry32(1212);
  rect(g, 0, 0, 460, 368, vGrad(g, 0, 368, [[0, '#3a2c4a'], [1, '#241c34']]));
  for (const px of [14, 120, 326, 432]) rect(g, px, 30, 14, 338, 'rgba(201,162,75,0.35)');
  // checker marble floor
  for (let row = 0; row < 4; row++) {
    const y1 = 368 + row * 24, y2 = y1 + 24;
    for (let col = 0; col < 8; col++) {
      const x1 = col * 58 - row * 8, x2 = x1 + 58;
      const gold = twin.has('tile-gold') && row === 3 && col === 6;
      poly(g, [[x1, y2], [x2, y2], [x2 - 8, y1], [x1 - 8, y1]],
        gold ? '#e8c877' : ((row + col) % 2 ? '#2a2438' : '#d9cfb8'));
    }
  }
  // carpet
  poly(g, [[196, 368], [304, 368], [340, 460], [160, 460]], twin.has('carpet-purple') ? '#6a2a8a' : '#a31f24');
  poly(g, [[210, 368], [290, 368], [316, 460], [184, 460]], twin.has('carpet-purple') ? '#8a3fa0' : '#c93a3a');
  if (twin.has('petals')) for (const [px, py] of [[166, 424], [182, 438], [152, 442], [196, 448], [172, 410]])
    ell(g, px, py, 9, 5.4, '#e87a9a', 0.6);
  // side mirrors
  function sideMirror(x) {
    poly(g, [[x, 330], [x, 150], [x + 38, 104], [x + 76, 150], [x + 76, 330]], '#c9a24b');
    poly(g, [[x + 8, 322], [x + 8, 152], [x + 38, 116], [x + 68, 152], [x + 68, 322]],
      vGrad(g, 110, 330, [[0, '#a8c4d4'], [1, '#5e7a94']]));
    poly(g, [[x + 14, 322], [x + 44, 140], [x + 58, 140], [x + 34, 322]], 'rgba(255,255,255,0.28)');
  }
  sideMirror(28); sideMirror(356);
  if (twin.has('stranger')) {
    ell(g, 66, 262, 20, 52, 'rgba(20,16,32,0.85)');
    circ(g, 66, 198, 15, 'rgba(20,16,32,0.9)');
    circ(g, 61, 196, 2.6, '#ffd75e'); circ(g, 71, 196, 2.6, '#ffd75e');
  }
  if (twin.has('mirror-crack')) {
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3;
    for (const [x2, y2] of [[366, 160], [424, 168], [372, 292], [420, 300], [394, 130], [394, 322]]) {
      g.beginPath(); g.moveTo(394, 224); g.lineTo((394 + x2) / 2 + 8, (224 + y2) / 2 - 6); g.lineTo(x2, y2); g.stroke();
    }
    circ(g, 394, 224, 6, 'rgba(255,255,255,0.9)');
  }
  // center mirror with her reflection
  poly(g, [[186, 372], [186, 150], [250, 88], [314, 150], [314, 372]], '#c9a24b');
  poly(g, [[196, 362], [196, 152], [250, 100], [304, 152], [304, 362]],
    vGrad(g, 100, 362, [[0, '#b8d4e4'], [1, '#6e8aa8']]));
  g.save(); g.beginPath();
  g.moveTo(196, 362); g.lineTo(196, 152); g.quadraticCurveTo(250, 96, 304, 152); g.lineTo(304, 362); g.closePath(); g.clip();
  gownFigure(g, 250, 232, 1.06, twin.has('gown-teal') ? '#12a5a5' : '#c93a3a');
  if (twin.has('mirror-flower')) {
    for (let i = 0; i < 5; i++) { const a = i * 1.257; circ(g, 274 + Math.cos(a) * 8, 186 + Math.sin(a) * 8, 6.4, '#ffffff'); }
    circ(g, 274, 186, 5, '#ffd75e');
  }
  if (twin.has('fan')) {
    poly(g, [[206, 338], [176, 306], [196, 292], [222, 316]], '#f2b84b');
    for (const a of [0, 0.5, 1]) line(g, 206, 338, 182 + a * 34, 300 + a * 10, '#a87a28', 2.6);
  }
  poly(g, [[204, 362], [252, 130], [272, 130], [232, 362]], 'rgba(255,255,255,0.22)');
  g.restore();
  // the real woman, crimson, facing her reflection
  gownFigure(g, 148, 238, 1.02, '#a31f24');
  circ(g, 124, 336, 9, twin.has('glove-black') ? '#1c1c26' : '#ffffff');
  circ(g, 172, 336, 9, '#ffffff');
  // chandelier
  line(g, 230, 0, 230, 34, '#c9a24b', 4);
  arcStroke(g, 230, 52, 52, 0.3, 2.84, '#c9a24b', 5);
  for (const cx of [182, 206, 230, 254, 278]) {
    const cy = 44 + Math.abs(cx - 230) * 0.32;
    rect(g, cx - 3.4, cy - 16, 7, 18, '#f3e7c8');
    if (!twin.has('chandelier-dark')) { glow(g, cx, cy - 22, 20, 'rgba(255,214,140,0.8)'); ell(g, cx, cy - 22, 4.4, 7.6, '#ffb84b'); }
    circ(g, cx, cy + 16, 4, '#d8ecf4');
  }
  circ(g, 230, 62, 8, '#c9a24b');
  if (twin.has('dove')) {
    ell(g, 84, 82, 17, 10, '#ffffff', -0.25); circ(g, 100, 74, 7, '#ffffff');
    poly(g, [[106, 72], [116, 76], [105, 79]], '#e8862e');
    arcStroke(g, 78, 70, 20, 3.6, 5.9, '#e8ecf4', 9);
    poly(g, [[68, 86], [50, 96], [70, 94]], '#d8dee8'); circ(g, 102, 72, 1.8, '#22303a');
  }
  // statue with orb, left
  rect(g, 28, 392, 44, 40, '#8a93a8'); rect(g, 22, 384, 56, 10, '#a8b2c4');
  ell(g, 50, 352, 15, 34, '#c4ccd8'); circ(g, 50, 308, 12, '#c4ccd8');
  arcStroke(g, 50, 304, 12, 3.3, 6.1, '#9aa4b8', 7);
  line(g, 60, 332, 44, 348, '#c4ccd8', 9);
  if (!twin.has('orb-gone')) { glow(g, 44, 340, 24, 'rgba(255,215,94,0.7)'); circ(g, 44, 340, 12, '#ffd75e'); }
  // candelabra right of the center mirror
  line(g, 340, 420, 340, 362, '#c9a24b', 6); ell(g, 340, 424, 18, 5, '#8a6a24');
  for (const cx of [324, 340, 356]) {
    rect(g, cx - 3.6, 340, 7.4, 20, '#f3e7c8');
    if (!twin.has('candelabra-out')) { glow(g, cx, 332, 18, 'rgba(255,214,140,0.8)'); ell(g, cx, 332, 4.4, 7.6, '#ffb84b'); }
  }
  // peacock, tail fanned
  const tail = twin.has('peacock-green') ? '#1e9a5c' : '#2a62b5';
  for (let i = -3; i <= 3; i++) {
    const a = -1.5708 + i * 0.34;
    line(g, 404, 404, 404 + Math.cos(a) * 52, 404 + Math.sin(a) * 52, tail, 9);
    circ(g, 404 + Math.cos(a) * 54, 404 + Math.sin(a) * 54, 8.4, tail);
    circ(g, 404 + Math.cos(a) * 54, 404 + Math.sin(a) * 54, 3.8, '#ffd75e');
  }
  ell(g, 404, 408, 16, 20, '#14707a'); circ(g, 404, 382, 8.4, '#14707a');
  poly(g, [[404, 380], [416, 384], [404, 388]], '#e8862e');
  for (const a of [-0.5, 0, 0.5]) line(g, 404, 374, 404 + Math.sin(a) * 12, 362, '#14707a', 3);
  finishPainting(g, rng);
}

export const PAINTERS = {
  harbor: paintHarbor, clockmaker: paintClockmaker, market: paintMarket,
  observatory: paintObservatory, glasshouse: paintGlasshouse, portrait: paintPortrait,
  alpine: paintAlpine, desert: paintDesert, reef: paintReef,
  library: paintLibrary, bakery: paintBakery, mirror: paintMirror,
};
// Render one panel (original or twin) into an offscreen canvas at 2x for a crisp magnifier.
export function renderPanel(caseId, forgeryIds) {
  const c = document.createElement('canvas'); c.width = 920; c.height = 920;
  const g = c.getContext('2d'); g.scale(2, 2);
  PAINTERS[caseId](g, new Set(forgeryIds));
  return c;
}
