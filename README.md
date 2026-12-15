# Twinlight Atelier

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/brendley224der/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/brendley224der/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for the make.fun "best spot the
difference game" bounty. Static files under `game/` — open
`game/index.html` in desktop Chrome, or run `node serve.ts` and visit
http://localhost:8080. No network requests, no libraries, all art drawn
in code.

## How to play
- Two near-identical pictures sit side by side in gilt frames. **8
  differences** hide in each scene; the big counter shows how many remain.
- Click a difference in **either** panel — both twins get a ringed ✓ marker,
  and the ledger strip names what you found ("Buoy swapped red for green").
- Wrong clicks cost **8 seconds** and break your combo. Chain finds for
  combo points; leftover time pays double at scene's end.
- **H** spends one of 3 hints: a shimmering dashed ring circles a hiding
  difference in both panels (−40 points).
- Three scenes of rising subtlety: **Harbor at First Light**,
  **The Midnight Bakery**, **Observatory Garden** (keys 1/2/3 or click tabs).
- Keyboard play: arrows move a lens, Tab swaps panel, Enter marks.
  R restart, P pause, M mute, ? help. Sound is synthesized (WebAudio) —
  find-chimes rise in pitch with your combo.

## Layout
- `game/src/config.js` — scenes and every declared difference
- `game/src/scenes.js` — the three twin pictures, drawn parametrically
- `game/src/world.js` — state and rules (find/miss/hint/clock) + self-test
- `game/src/render.js` — header counter, gilt panels, markers, ledger, overlays
- `game/src/audio.js` — WebAudio chimes, thuds and fanfare
- `game/src/shots.js` — staged screenshot states (`?shot=cover|bakery|garden|help`)
- `game/src/main.js` — input and frame loop
- `main.ts` — hands `game/` + `screenshots/` to `/output` with the dossier

Screenshots in `screenshots/` are real renders of the game's own code in
headless Chromium at 1280×800, from the `?shot=` states in `shots.json`.
