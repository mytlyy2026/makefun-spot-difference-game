# makefun-spot-difference-game

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mytlyy2026/makefun-spot-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mytlyy2026/makefun-spot-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns — Night Market Hunt** is an original spot-the-difference game in plain static files. Five hand-drawn scenes — a lantern-lit Night Market, Harbor Dawn, a glass Greenhouse, a Station Platform and the Festival Square — each hide 8 to 12 differences of eight kinds: colour changes, vanished and extra objects, moved items, counts, patterns, sign wording and sizes. Every scene plays in Normal and Hard mode (ten cards on the level select), with a countdown timer that shifts green to yellow to red, three hearts that wrong clicks erode, combo scoring for fast finds, a region hint that points at the neighbourhood rather than the pixel, and a 2.2x magnifier that zooms both pictures in sync. Found differences light up as numbered, mirrored rings on both panels; clearing a scene awards up to three stars for speed and accuracy. All art is Canvas vector drawing and all sound is synthesized with WebAudio — no image or audio files, no network requests.

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080, then open that address in desktop Chrome (the game uses ES modules, so serve it over http rather than opening the file directly)
# hand the entry in the way the grader does:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

**Controls:** click a difference in either picture to mark it · hold the mouse (or press Z) for the magnifier · Arrows/WASD move the crosshair, Enter/Space marks, Tab switches picture · H hint (3 per scene, 2 in Hard; the glow rings the neighbourhood nearest your gaze) · P pause · R restart · L level select · M mute. Wrong clicks cost 5 seconds and 25 points; every third miss costs a heart. Fast consecutive finds build a combo worth bonus points (and a rising chime), and leftover time converts to score at the settlement. The screenshots are the game's own deterministic scenes: open `game/index.html?shot=cover&seed=1` (or `magnify`, `levels`, `win`) to see exactly what was captured.

Source layout (one job per file): `game/src/config.js` geometry, level and scoring tables, `random.js` seeded RNG for decoration, `differences.js` the 47 hidden differences with positions and kinds, `scenes.js` the five vector-drawn scenes and their altered twins, `world.js` the state machine, timer, hearts, combos and settlement, `render.js` twin panels, mirrored markers, HUD, magnifier and menus, `input.js` mouse and keyboard, `audio.js` synthesized sound, `shots.js` deterministic screenshot scenes, `main.js` wiring and the frame loop.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zesty-walrus-57-9152&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
