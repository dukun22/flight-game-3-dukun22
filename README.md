# Aurora Courier — Night Mail Run

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/dukun22/flight-game-3-dukun22/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/dukun22/flight-game-3-dukun22/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

A pseudo-3D night-mail flight game for the desktop browser. Fly the
Aurora Post plane through glowing delivery rings over an aurora fjord, a
snowpeak sunrise, a lighthouse harbour town and a rainy runway — then keep
going past a volcanic ash coast, a desert starfield, jungle river mist, a
neon harbour, an ice canyon and a championship dawn summit.

**10 named courses · 145 delivery rings · chase + cockpit cameras · tower
radio · combo scoring · fuel / hull / dawn-timer pressure · unlock
progression · synthesised WebAudio engine, wind and ring chimes. No
network, no assets, static files only.**

![Aurora Fjord at night](screenshots/1-cover.jpg)

## How to play

Open `game/index.html` in a desktop browser (or serve the folder, e.g.
`python3 -m http.server -d game`). Everything runs offline.

| Input | Action |
| --- | --- |
| `W A S D` / arrow keys | Pitch and roll |
| Mouse move | Steer toward the pointer |
| Hold mouse / `SHIFT` | Boost throttle |
| `B` | Brake |
| `C` | Chase / cockpit camera (course select on title) |
| `P` | Pause |
| `H` | Help |
| `M` | Mute |
| `ENTER` | Start / next route |
| `R` | Retry route |
| `ESC` | Back |

Thread each glowing ring to deliver the mail. Dead-centre hits and green
bonus rings pay extra; combos multiply your score and misses reset them.
The HUD always shows altitude, speed and heading, plus rings, score,
combo, dawn timer, a route minimap, mission checklist and fuel/hull
gauges. Finish a route to unlock the next; best scores are saved locally.

## Screenshots

Deterministic renders of the real game (`?shot=cover|cockpit|coast|landing`),
captured at 1280×480:

- `screenshots/1-cover.jpg` — Aurora Fjord chase view, gold ring ahead, title banner
- `screenshots/2-cockpit.jpg` — Snowpeak Sunrise cockpit, lit instruments
- `screenshots/3-coast.jpg` — Lighthouse Coast low pass, beam over the harbour town
- `screenshots/4-landing.jpg` — Rainy Runway final approach, PAPI lights

## Layout

- `game/` — the static game (index.html, style.css, ES modules in `src/`)
- `screenshots/` — 4 JPEG screenshots, first by name is the cover
- `shots.json` — screenshot manifest (names + queries)
- `main.ts` — entry builder: copies game + screenshots, writes dossier
- `vendor/makefun-game.ts` — vendored make.fun dossier library (unchanged)

Run `MAKEFUN_OUTPUT_DIR=out node main.ts` to build the hand-in locally
(writes `out/dossier.json` plus copies of `game/` and `screenshots/`).
