// scenes.js — six procedural paintings. Each painter draws BOTH panels:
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

export const PAINTERS = {
  harbor: paintHarbor, clockmaker: paintClockmaker, market: paintMarket,
  observatory: paintObservatory, glasshouse: paintGlasshouse, portrait: paintPortrait,
};
// Render one panel (original or twin) into an offscreen canvas at 2x for a crisp magnifier.
export function renderPanel(caseId, forgeryIds) {
  const c = document.createElement('canvas'); c.width = 920; c.height = 920;
  const g = c.getContext('2d'); g.scale(2, 2);
  PAINTERS[caseId](g, new Set(forgeryIds));
  return c;
}
