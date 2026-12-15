// input.js — mouse marks, magnifier, keyboard crosshair, buttons, shortcuts.
import { PANEL, CASES } from './config.js';
import { unlockAudio, sfx } from './audio.js';

export function panelAt(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.size) return -1;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.size) return 0;
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.size) return 1;
  return -1;
}
export function markAtScreen(game, x, y) {
  const panel = panelAt(x, y);
  if (panel < 0) return 'ignored';
  const px = panel === 0 ? PANEL.leftX : PANEL.rightX;
  const result = game.mark(panel, x - px, y - PANEL.y);
  if (result === 'found') { sfx.found(game.run.streak); if (game.screen === 'reveal') sfx.stamp(); }
  else if (result === 'wrong') sfx.wrong();
  else if (result === 'escaped') { sfx.wrong(); sfx.escape(); }
  return result;
}
export function doAction(game, action) {
  sfx.ui();
  if (action.startsWith('case:')) { game.startCase(Number(action.slice(5))); return; }
  switch (action) {
    case 'hint': if (game.useHint()) sfx.hint(); break;
    case 'magnifier': game.magnifier = !game.magnifier; break;
    case 'pause': if (game.screen === 'play') game.screen = 'paused'; break;
    case 'resume': if (game.screen === 'paused') game.screen = 'play'; break;
    case 'archive': game.screen = 'archive'; break;
    case 'retry': if (game.run) game.startCase(game.run.index); break;
    case 'next':
      if (!game.run) break;
      if (game.run.index >= CASES.length - 1) game.screen = 'campaign';
      else game.startCase(game.run.index + 1);
      break;
  }
}
export function attachInput(game, canvas) {
  const toGame = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * (canvas.width / r.width),
             y: (ev.clientY - r.top) * (canvas.height / r.height) };
  };
  canvas.addEventListener('pointermove', (ev) => { game.mouse = { ...toGame(ev), down: game.mouse.down }; });
  canvas.addEventListener('pointerdown', (ev) => {
    unlockAudio();
    const p = toGame(ev); game.mouse = { ...p, down: true };
    game.cursor.active = false;
    for (const b of [...game.buttons].reverse())
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { doAction(game, b.action); return; }
    if (game.screen === 'play') markAtScreen(game, p.x, p.y);
  });
  canvas.addEventListener('pointerup', () => { game.mouse.down = false; });
  window.addEventListener('keydown', (ev) => {
    unlockAudio();
    const k = ev.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(k)) ev.preventDefault();
    if (k === 'Escape') {
      if (game.screen === 'play') game.screen = 'paused';
      else if (game.screen === 'paused') game.screen = 'play';
      return;
    }
    if (k === 'h' || k === 'H') { if (game.useHint()) sfx.hint(); return; }
    if (k === 'm' || k === 'M') { game.magnifier = !game.magnifier; return; }
    if (k === 'r' || k === 'R') { if (game.run && game.screen !== 'archive') game.startCase(game.run.index); return; }
    if (k === 'a' || k === 'A') { if (game.screen !== 'play') game.screen = 'archive'; return; }
    if (game.screen === 'archive' && k >= '1' && k <= '6') {
      const i = Number(k) - 1; if (i < game.unlocked) game.startCase(i); return;
    }
    if (game.screen === 'reveal' && (k === 'Enter' || k === ' ')) { doAction(game, 'next'); return; }
    if (game.screen !== 'play') return;
    const c = game.cursor, step = ev.shiftKey ? 4 : 16;
    if (k.startsWith('Arrow')) {
      c.active = true;
      if (k === 'ArrowLeft') { c.x -= step; if (c.x < 0 && c.panel === 1) { c.panel = 0; c.x = PANEL.size + c.x; } }
      if (k === 'ArrowRight') { c.x += step; if (c.x > PANEL.size && c.panel === 0) { c.panel = 1; c.x -= PANEL.size; } }
      if (k === 'ArrowUp') c.y -= step;
      if (k === 'ArrowDown') c.y += step;
      c.x = Math.max(0, Math.min(PANEL.size, c.x));
      c.y = Math.max(0, Math.min(PANEL.size, c.y));
      return;
    }
    if ((k === 'Enter' || k === ' ') && c.active) {
      const px = c.panel === 0 ? PANEL.leftX : PANEL.rightX;
      markAtScreen(game, px + c.x, PANEL.y + c.y);
    }
  });
}
