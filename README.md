# Lantern Town

Cozy handheld-console-style town game. Phase 1 = offline, one city block, computer-controlled characters.

## Requirements
- Node.js 20.19 or newer (https://nodejs.org)

## Run it
```bash
npm install
npm run dev        # prints a Local and a Network URL
```
Open the **Network** URL on your phone (same Wi-Fi) to test on the real device.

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
  core/              constants, clock, characters, saving (grows from F3)
  scenes/            BootScene, HelloScene (F1 proof), later Outdoor/Interior
  ui/                sheets and widgets (F11)
  data/              JSON content (F12 onwards)
public/
  assets/            art and audio (F6)
```

## F1 is done when
- `npm run dev` shows the LANTERN TOWN screen with a glowing lantern, a tile grid, a live UTC clock and an fps readout.
- The same screen loads from your Vercel URL on your phone.
- Rotating the phone resizes it without a glitch.
