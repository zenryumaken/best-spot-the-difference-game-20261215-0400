# The Twin Archive

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zenryumaken/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zenryumaken/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

*Every painting in this museum has a lying twin. You are the night archivist.*

A spot-the-difference mystery in twelve cases — 130 named lies in all. Each
case hangs two framed paintings side by side — **THE ORIGINAL** and **THE
TWIN** — and the twin is a forgery hiding 7 to 14 differences. Find every lie before the museum clock
strikes dawn, and the case file names each one as you catch it: *the moon lost
its crater*, *a third gull appeared*, *the lighthouse lamp turned green*.
Name the last lie and a red wax seal slams across the twin: **CASE CLOSED**.

## The twelve cases

1. **Harbor at Dusk** — 7 lies, a gentle first night shift.
2. **The Clockmaker's Shop** — 8 lies among the gears and the shop cat.
3. **Night Market of Lanterns** — 9 lies under a hundred paper lanterns.
4. **The Observatory** — 10 lies written in the stars.
5. **Botanical Glasshouse** — 11 lies, growing quietly.
6. **The Twin Portrait** — 12 lies. She sat for one portrait; two came back.
7. **Snowy Alpine Chapel** — 11 lies under fresh snow at dawn.
8. **Desert Caravan at Noon** — 11 lies. Three camels crossed; count again.
9. **The Sunken Bell Reef** — 12 lies around a bell that rings under the sea.
10. **The Autumn Library** — 12 lies among the shelves and the library cat.
11. **Rainy Bakery Street** — 13 lies in warm bread and cold rain.
12. **The Mirror Gallery** — 14 lies. Her reflection does not obey her anymore.

Cases unlock in order. Difficulty rises with more lies, subtler forgeries
(recolors, vanishings, count changes, flips), and less museum-clock time
per lie.

## How to play

- **Click** a difference in either painting. Found lies get a numbered gold
  ring on both panels and their name in the case file.
- **Wrong marks** splatter red ink, cost 8 seconds, and earn a wax-seal
  strike. Three strikes and the twin escapes.
- **Combo**: finds in a row raise the multiplier (×2, ×3, ×4).
- **H / HINT** — the archivist's lantern glows over one quarter of both
  paintings (limited per case, costs score).
- **M / LENS** — a brass magnifier follows your mouse at 2.1× zoom.
- **Arrow keys + Enter** — move the gold crosshair and mark by keyboard
  (Shift for fine steps). Fully playable without a mouse.
- **Esc** pause · **R** restart case · **A** back to the archive.
- Close a case for 1–3 stars (time, strikes, lanterns) plus a time bonus.
  Close all twelve and the archive is true again.

All twelve paintings are procedural canvas art — the same painter draws both
panels, and the twin applies its named forgeries. No external assets, no
network, deterministic seeded randomness, synthesized Web Audio cues.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
node main.ts         # hand in: copies game/ + screenshots/, writes dossier.json
```

Screenshot staging (`?shot=cover|archive|market|reveal&seed=7`) plays the
real rules to set each scene; `?autotest=1` runs the end-to-end rule checks.

## Source layout

- `game/src/config.js` — the twelve cases, layout, tuning
- `game/src/differences.js` — every forgery, named, with its position
- `game/src/scenes.js` — the twelve procedural paintings (original + twin)
- `game/src/state.js` — campaign progress and case rules
- `game/src/render.js` — museum hall, frames, case file, archive, reveal
- `game/src/input.js` — mouse, magnifier, keyboard crosshair, buttons
- `game/src/audio.js` — synthesized sound cues
- `game/src/shots.js` — screenshot staging through real play
- `game/src/random.js` — seeded RNG
- `game/src/main.js` — bootstrap, clock loop, self-test hook

MIT licensed. An original game: names, art, and cases were made for this entry.
