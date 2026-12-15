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
    game.unlocked = 6; game.stars = [3, 3, 2, 2, 0, 0];
    game.best = [2140, 1985, 1760, 1590, 0, 0]; game.totalScore = 7475;
    game.screen = 'archive';
    return;
  }
  if (name === 'portrait') {
    // Case VI finale: six of twelve lies ringed, lantern hint glowing
    game.unlocked = 6; game.stars = [3, 3, 3, 2, 2, 0];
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
    game.unlocked = 6;
    game.startCase(Number(name.slice(4)) - 1);
    game.mark(1, game.run.diffs[0].x, game.run.diffs[0].y);
    game.mark(1, game.run.diffs[2].x, game.run.diffs[2].y);
    game.run.timeLeft = Math.floor(game.run.caseDef.seconds * 0.62);
    return;
  }
  // cover: mid-hunt in Case I — four biggest lies ringed, three still hidden
  game.startCase(0);
  for (const id of ['lamp-green', 'sail-crimson', 'moon-crater', 'buoy-stripe'])
    findById(game, id);
  game.run.timeLeft = 107;
  game.say('Four lies named. Three still hide in the twin.', 99);
}
