// main.js — bootstrap, the museum-clock loop, screenshot staging, self-test hook.
import { Archive } from './state.js';
import { render } from './render.js';
import { attachInput, markAtScreen, doAction } from './input.js';
import { stageShot } from './shots.js';
import { PANEL, CASES } from './config.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const game = new Archive(seed);
const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
attachInput(game, canvas);

if (params.get('shot')) stageShot(game, params.get('shot'));

let last = performance.now(), lastWholeSecond = -1;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.tick(dt);
  if (game.screen === 'play' && game.run && !game.frozen) {
    const whole = Math.ceil(game.run.timeLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 5 && whole > 0) sfx.tick();
      if (game.screen === 'escaped') sfx.escape();
    }
  }
  render(game, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ?autotest=1 drives the real rules end to end and reports into the DOM.
if (params.get('autotest')) {
  const results = [];
  const check = (name, cond) => results.push((cond ? 'PASS ' : 'FAIL ') + name);
  try {
    localStorage.removeItem('twin-archive-v2');
    const t = new Archive(7);
    t.startCase(0);
    check('case1 has 7 diffs', t.run.diffs.length === 7);
    for (const d of [...t.run.diffs]) markAtScreen(t, PANEL.rightX + d.x, PANEL.y + d.y);
    check('case1 completes to reveal', t.screen === 'reveal');
    check('stars awarded', t.run.stars >= 1 && t.stars[0] >= 1);
    check('case2 unlocked', t.unlocked >= 2);
    doAction(t, 'next');
    check('next opens case2', t.screen === 'play' && t.run.index === 1 && t.run.diffs.length === 8);
    const before = t.run.timeLeft;
    const wrong = markAtScreen(t, PANEL.leftX + 230, PANEL.y + 430);
    check('wrong mark strikes + time penalty', wrong === 'wrong' && t.run.strikes === 1 &&
      Math.abs((before - t.run.timeLeft) - 8) < 0.001);
    check('hint spends a lantern', t.useHint() && t.run.hintsLeft === t.run.caseDef.hints - 1);
    const glow = t.run.hintGlow;
    check('hint quadrant holds a hidden lie', t.run.diffs.some(d => !d.found &&
      (d.x < 230 ? 0 : 1) === glow.qx && (d.y < 230 ? 0 : 1) === glow.qy));
    t.run.timeLeft = 0.01; t.tick(0.05);
    check('timeout escapes', t.screen === 'escaped');
    doAction(t, 'retry');
    check('retry restarts case', t.screen === 'play' && t.run.strikes === 0);
    // keyboard cursor mark
    const d0 = t.run.diffs[0];
    t.cursor = { panel: 1, x: d0.x, y: d0.y, active: true };
    check('keyboard-position mark finds', markAtScreen(t, PANEL.rightX + d0.x, PANEL.y + d0.y) === 'found');
    // three strikes escape
    markAtScreen(t, PANEL.leftX + 230, PANEL.y + 430);
    markAtScreen(t, PANEL.leftX + 230, PANEL.y + 430);
    markAtScreen(t, PANEL.leftX + 230, PANEL.y + 430);
    check('three strikes escape', t.screen === 'escaped');
    // unlock chain: closing case VII opens case VIII
    t.unlocked = 7;
    t.startCase(6);
    for (const d of [...t.run.diffs]) markAtScreen(t, PANEL.rightX + d.x, PANEL.y + d.y);
    check('case7 completes, case8 unlocked', t.screen === 'reveal' && t.unlocked >= 8);
    // final case to campaign end
    t.unlocked = CASES.length;
    t.startCase(11);
    check('case12 has 14 diffs', t.run.diffs.length === 14);
    for (const d of [...t.run.diffs]) markAtScreen(t, PANEL.leftX + d.x, PANEL.y + d.y);
    check('case12 completes', t.screen === 'reveal');
    doAction(t, 'next');
    check('campaign end screen', t.screen === 'campaign');
    const counts = CASES.map((c, i) => { t.startCase(i); return t.run.diffs.length; });
    check('diff counts 7,8,9,10,11,12,11,11,12,12,13,14',
      counts.join(',') === '7,8,9,10,11,12,11,11,12,12,13,14');
    check('12 cases, 130 named lies', CASES.length === 12 &&
      counts.reduce((a, b) => a + b, 0) === 130);
  } catch (err) {
    results.push('FAIL exception: ' + err.message);
  }
  const pre = document.createElement('pre');
  pre.id = 'autotest-results';
  pre.textContent = results.join('\n');
  document.body.appendChild(pre);
  document.title = results.some(r => r.startsWith('FAIL')) ? 'AUTOTEST FAIL' : 'AUTOTEST PASS';
}
window.__twinArchive = game;
