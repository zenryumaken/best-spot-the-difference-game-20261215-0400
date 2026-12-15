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
    game.unlocked = 12; game.stars = [3, 3, 2, 2, 3, 2, 3, 0, 2, 0, 0, 0];
    game.best = [2140, 1985, 1760, 1590, 2050, 1720, 2210, 0, 1680, 0, 0, 0];
    game.totalScore = game.best.reduce((a, b) => a + b, 0);
    game.screen = 'archive';
    return;
  }
  if (name === 'portrait') {
    // Case VI: six of twelve lies ringed, lantern hint glowing
    game.unlocked = 12; game.stars = [3, 3, 3, 2, 2, 0, 0, 0, 0, 0, 0, 0];
    game.startCase(5);
    for (const id of ['hair-flower', 'brooch-shape', 'candle-flame', 'glove', 'vase-flower', 'mini-moon'])
      findById(game, id);
    game.run.timeLeft = 96;
    game.useHint(); // lantern glow over a quarter with a hidden lie
    game.say('Six lies named. Six still hide in her portrait.', 99);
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
    game.unlocked = 12;
    game.startCase(Number(name.slice(4)) - 1);
    game.mark(1, game.run.diffs[0].x, game.run.diffs[0].y);
    game.mark(1, game.run.diffs[2].x, game.run.diffs[2].y);
    game.run.timeLeft = Math.floor(game.run.caseDef.seconds * 0.62);
    return;
  }
  // cover: mid-hunt in Case VIII, the desert caravan — five biggest lies ringed
  game.unlocked = 12;
  game.stars = [3, 3, 2, 2, 3, 2, 3, 0, 0, 0, 0, 0];
  game.startCase(7);
  for (const id of ['sun-crimson', 'vulture', 'blanket-turquoise', 'camel-gone', 'pool-dry'])
    findById(game, id);
  game.run.timeLeft = 128;
  game.say('Five lies named. Six still hide in the caravan.', 99);
}
