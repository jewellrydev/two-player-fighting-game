# two-player-fighting-game

[![make.fun bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![make.fun rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/jewellrydev/two-player-fighting-game/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![make.fun reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/jewellrydev/two-player-fighting-game/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Ember Fist: Rooftop Rumble** is an original two-player fighting game played on a moonlit rooftop dojo: Kira the Ember Monk faces Grom the Stone Badger in best-of-3 rounds with jabs, heavy kicks, meter-powered specials, blocks and K.O. finishes. Everything is drawn in canvas and synthesized in WebAudio — no copied characters, art or music.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Then serve the game folder with any static server, for example `python3 -m http.server --directory game`, and open it in desktop Chrome. No build step, no network requests.

## Controls

- **P1 Kira:** A/D move · W jump · S block · F jab · G heavy kick · H special (Ember Bolt)
- **P2 Grom:** ←/→ move · ↑ jump · ↓ block · , jab · . heavy kick · / special (Stone Slam)
- **Enter / click** to start, **R** to rematch after a match ends

Jab is fast and short, the heavy kick reaches far but recovers slowly, and the special costs 35 meter and fires a projectile. Blocking turns hits into chip damage. First to 2 round wins takes the rooftop.

<sub>Entered on [make.fun](https://make.fun/?ref=irene-adler&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
