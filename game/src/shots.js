// shots.js — stages the four dossier screenshots by playing the real rules:
// real marks through game.mark, real hints, a real case closing. Clock frozen.
import { PANEL } from './config.js';

function findById(game, id) {
  const d = game.run.diffs.find(x => x.id === id);
  game.mark(1, d.x, d.y);
}
export function stageShot(game, name) {
  game.frozen = true;
  game.clock = 40; // settled animation state
  if (name === 'archive') {
    game.unlocked = 4; game.stars = [3, 2, 0, 0, 0, 0];
    game.best = [2140, 1985, 0, 0, 0, 0]; game.totalScore = 4125;
    game.screen = 'archive';
    return;
  }
  if (name === 'market') {
    game.unlocked = 6; game.stars = [3, 3, 0, 0, 0, 0];
    game.startCase(2);
    for (const id of ['lantern-teal', 'sign-moon', 'awning-stripe', 'extra-orange', 'roof-cat'])
      findById(game, id);
    game.run.timeLeft = 74;
    game.useHint(); // lantern glow over a quarter with a hidden lie
    game.say('Combo ×3 — the lantern glows over one quarter. 4 REMAIN', 99);
    game.mouse = { x: PANEL.rightX + 342, y: PANEL.y + 128, down: false };
    return;
  }
  if (name === 'reveal') {
    game.startCase(0);
    game.run.timeLeft = 63;
    for (const d of [...game.run.diffs]) game.mark(1, d.x, d.y);
    game.run.revealAt = game.clock - 2; // stamp landed
    game.say('', 0);
    return;
  }
  if (name.startsWith('case')) { // inspect any single case mid-hunt
    game.unlocked = 6;
    game.startCase(Number(name.slice(4)) - 1);
    game.mark(1, game.run.diffs[0].x, game.run.diffs[0].y);
    game.mark(1, game.run.diffs[2].x, game.run.diffs[2].y);
    game.run.timeLeft = Math.floor(game.run.caseDef.seconds * 0.62);
    return;
  }
  // cover: mid-hunt in Case I — two lies named, five still hidden
  game.startCase(0);
  findById(game, 'lamp-green');
  findById(game, 'sail-crimson');
  game.mark(0, 230, 420); // one honest detail marked: red ink + a strike
  game.run.timeLeft = 107;
  game.magnifier = true;
  game.mouse = { x: PANEL.rightX + 352, y: PANEL.y + 108, down: false };
  game.say('Two lies named. Five still hide in the twin.', 99);
}
