# Lantern Town

Cozy handheld-console-style town game. Phase 1 = offline, one city block, computer-controlled characters.
Progress and the task list live in `phase-1-plan.md`.

## Requirements
- Node.js 20.19 or newer (https://nodejs.org)

## Run it
```bash
npm install
npm run dev        # prints a Local and a Network URL
```
Open the **Network** URL on your phone (same Wi-Fi) to test on the real device.
In dev mode, script errors show in a red box at the bottom of the screen (`src/ui/debug.ts`); builds don't include it.

## Build and deploy to Vercel
```bash
npm run build      # type-checks, then writes the site to /dist
npm run preview    # serves /dist locally
```
1. Push this folder to a GitHub repository.
2. In Vercel: **Add New > Project**, import the repository.
3. Framework preset should say **Vite** (build command `npm run build`, output folder `dist`). Press **Deploy**.

## Folder map
```
src/
  main.ts            game setup (Phaser config)
  core/              constants, state, input, characters, pathfinding, map collision
  scenes/            BootScene (registers maps, art), WorldScene (plays any map)
  art/               placeholder tileset drawn in code (asset-key interface)
  ui/                console shell, map overlay, dev error box (sheets arrive in F11)
  data/maps/         Tiled JSON maps: lantern_row, home, library, boutique
public/
  assets/            real art goes here, listed in manifest.json
```

## Status
F1 to F6 plus the map overlay are built. See the progress log in `phase-1-plan.md`.
