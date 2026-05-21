# DOOM on Flipper

> *"But can it run DOOM?"* — yes. The pinball cabinet runs DOOM.

A [Fliphetic](https://github.com/PANDORMedia/fliphetic) app that boots **real
id Software DOOM (1993)** on the cabinet's vertical playfield screen, with a
hellfire-themed DMD and backglass that mirror the running game.

## Screens

| Screen        | URL                  | Shows |
|---------------|----------------------|-------|
| **Playfield** | `/`                  | Real DOOM running in a DOS emulator ([js-dos](https://js-dos.com)) |
| **DMD**       | `/?screen=dmd`       | DOOM wordmark, scrolling marquee, live playfield feed, run status |
| **Backglass** | `/?screen=backglass` | Wall of hellfire, DOOM wordmark, live playfield feed, session clock |

DOOM itself can't expose its internal health/ammo, so "data from game" is the
two things we *can* observe: whether the emulator is running and a best-effort
JPEG grab of the playfield canvas. The DMD and backglass poll both from a tiny
relay and degrade gracefully (themed fire + `NO SIGNAL`) if a grab fails.

## How it works

```
playfield (DOOM)  --POST /state-->  relay  <--GET /state--  dmd + backglass
```

- **`site/`** — static front-end (served by nginx).
  - `doom.jsdos` — vendored DOOM bundle (`DOOM.EXE` + `DOOM.WAD`), ~5.5 MB.
  - `js/doom.js` — boots js-dos, broadcasts run state + screen grabs.
  - `js/dmd.js` / `js/backglass.js` — themed screens that subscribe to the relay.
  - `js/fire.js` — the classic PSX DOOM fire effect (Fabien Sanglard's algo).
- **`relay/server.js`** — dependency-free Node HTTP relay holding one state
  blob in memory.
- **`deploy/`** — `docker-compose.yml` (nginx `game` + node `relay`) and
  `nginx.conf` (proxies `/state` to the relay).
- **`fliphetic.toml`** — app manifest: three screens, compose entry point.

## Deploy

This is a Fliphetic app. Register it on the cabinet dashboard
(`http://100.125.185.88:8080`) and deploy — the orchestrator builds the compose
project and wires the three cabinet screens to the URLs above.

Locally:

```sh
cd deploy && docker compose up --build
# playfield  http://localhost:8080/
# dmd        http://localhost:8080/?screen=dmd
# backglass  http://localhost:8080/?screen=backglass
```

(`docker compose` assigns the host port dynamically; check `docker compose ps`.)

## Credits

DOOM © id Software. Emulation by [js-dos](https://js-dos.com) / dosbox.
Built for the lols. It runs DOOM.
