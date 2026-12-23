# Sunset Kart — Neon Coast Grand Prix

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/taekwonayala806-design/sunset-kart/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/taekwonayala806-design/sunset-kart/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

Built for make.fun's [Make the best kart racer game](https://make.fun/bounty/best-kart-racer-game-20261222-1600) bounty.

An original, fully offline pseudo-3D kart racer for desktop Chrome. No build
step, no network requests, no external assets — every pixel is canvas-drawn
and every sound is synthesized with WebAudio.

![Racing the neon coast at sunset](screenshots/01-race.jpg)
![Title screen and starting grid](screenshots/02-title.jpg)

## The race

Golden hour on the Neon Coast: a striped retro sun over the sea, palm trees,
beach umbrellas, glowing lamps and neon billboards — and eight karts on the
grid. **3 laps** against **7 named AI rivals** (MIO, KAI, ZED, PIP, RUE,
NOA, JUN) with rubber-band pacing, lane wandering and bump physics.

- **Item boxes** every few corners: 🚀 turbo boost, 🛡️ shield (spin out
  anyone who touches you), 🍌 banana (hits the kart behind you)
- **Drift** with SHIFT for a mini-turbo, hit cyan **boost pads**, but keep
  off the sand — it bogs you down
- Hills, hairpins and a chequered finish gantry; centrifugal push throws
  you wide if you take corners flat out
- Full HUD: lap counter, race clock, best lap, live position, speedometer,
  item slot, standings tower and race-progress bar
- Countdown start, final-lap call, finish podium with crown

## Controls

| Key | Action |
|---|---|
| ↑ / ↓ | accelerate / brake |
| ← → | steer |
| SHIFT | drift boost |
| SPACE | use item |
| ENTER / click | start / race again |

## Run it

Serve the folder statically and open `game/index.html`, e.g.
`npx serve .` then visit `/game/`. Screenshot demo states:
`game/index.html?demo=race`, `?demo=grid`, `?demo=finish`.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/track.js`,
  `src/karts.js`, `src/render.js`, `src/main.js`)
- `screenshots/` — real renders of the game
- `main.ts` — make.fun entry program (writes `dossier.json`)
- `vendor/makefun-game.ts` — kit library, unchanged

MIT licensed.
