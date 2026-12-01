# DUSKBORNE
[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/mroisxyz/duskborne/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/mroisxyz/duskborne/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

DUSKBORNE is an original top-down 2D survival game on a hand-charted marsh: gather timber, ore, fibre and berries, raise a campfire, spear, lantern or shelter, and hold the fire through the night while hunger, rain, Gloomhounds and Mire Wasps close in.

Run locally with `node serve.ts` and open http://localhost:8080, or build the hand-in with `MAKEFUN_OUTPUT_DIR=out node main.ts`. Controls: WASD/arrows move, E gather or rest at the fire, C craft, Space strike, Q eat the selected berries, 1-4 select a pack slot, P pause, R restart. Screenshot routes are `?shot=cover|gather|night|danger&seed=1`.

Modules in `game/src/`: `config.js` (rules and palette), `random.js` (seeded variation), `world.js` (chart and light), `player.js` (movement, health, hunger, pack), `creatures.js` (two threat behaviours), `crafting.js` (recipes and effects), `input.js` (keys and clicks), `render.js` (canvas painting), `hud.js` (journal readouts), `shots.js` (deterministic frames), `main.js` (loop and boot).

Verified: four PNG screenshots at 1280x720 (under 171 KiB each), a 960,845-byte `dossier.json` from `buildDossier`, two runs writing byte-identical output, zero console errors and about 61 FPS in headless Chromium.

Bounty: https://make.fun/bounty/best-survival-game-20261130-2200

<!-- The verified figures above come from local checks, not from a live submission. -->
<!-- The badges link straight to the public bounty and its leaderboard. -->
