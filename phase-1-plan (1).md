# Lantern Town: Phase 1 Handoff and Task List

*Give this file (plus `game-design-doc.md` and `lantern-town.html`) to Claude at the start of any chat to continue the project.*

---

## 0. Starter prompt (copy, paste, attach the 3 files)

> I'm continuing my project **Lantern Town**, a cozy handheld-console-style town game (top-down, GBA-inspired pixel look, collectible musical creatures, universal clock). I've attached `game-design-doc.md` (design), `phase-1-plan.md` (this plan and progress log), and `lantern-town.html` (the current UI prototype). We are doing **Phase 1: offline game with one city block and computer-controlled characters only**. Please read both documents, then start with task **[TASK ID]**. Build one task at a time, hand over only the files that changed, and update the progress log when I say a task is done.

---

## 1. Project brief

- **What:** a calm, social town game. You walk a city, enter buildings, read in libraries, collect **Glimmers** (night spirits) and **Hummers** (creatures made of sound), buy clothes, and wind down. No combat.
- **Now:** fully **offline** with the player and **computer-controlled characters (NPCs)** only. Live players come later (Phase 4).
- **Content order:** city **block by block**, then **area by area**, then **city by city**.
- **Look:** modern handheld-console shell around a 2.5D pixel world. The UI shell is already built in `lantern-town.html` (graphite body, status bar on top, display, stick, A/B/Emote/Bag keys, Back/Menu/Map/Select, symmetric/right/left layouts, landscape layout, frosted-glass sheets).
- **Era:** the starting era is summer 2003 (my proposal; a time machine to other eras comes in a later phase).

## 2. Art approach (decided)

- **Claude designs placeholder art for now** (code-drawn tiles, character layers, creatures, UI icons).
- **You will replace it with your own art later**, so everything must go through an **asset-key interface**: the game asks for `"tile.grass"` or `"char.hair.curly"` and an asset file provides it. Swapping art means replacing files, never changing game code.
- Pixel grid: **16×16 tiles**, characters about 1.5 tiles tall, scaled with crisp pixels.

## 3. Tech decisions (Phase 1)

| Area | Choice |
|---|---|
| Language and tooling | TypeScript, Vite |
| Engine | Phaser 3 (scenes, tilemaps, input, audio) |
| Maps | Tiled editor, exported as JSON |
| Content | Data files (JSON): dialogue, items, schedules, library facts |
| Saving | Browser storage with export/import |
| Offline | PWA (manifest and service worker) |
| Hosting | Static host (Vercel) |

**Key rule:** player, NPCs and (later) remote players are the same kind of **Character**, each driven by a different "controller" (touch input, NPC brain, or later a network feed). This keeps live players an easy swap.

## 4. Phase 1 tasks

### A. Foundation

| ID | Task | Done when |
|---|---|---|
| F1 | Project setup: Vite + TypeScript + Phaser; folders for core, scenes, ui, data, assets; build and deploy scripts | Empty game boots on a phone from a Vercel URL |
| F2 | Port the console UI shell around the Phaser canvas; all controls feed one input layer (stick, A, B, Emote, Bag, Back, Menu, Map, Select, keyboard) | Every key and layout from the prototype works |
| F3 | Character model with controllers (LocalInput, NpcBrain, RemoteFeed placeholder) | Player and a test NPC move through the same code |
| F4 | Scene manager: outdoor and interior scenes, door warps with fade, spawn points | Walk through a door and back, position remembered |
| F5 | Tiled map loader: ground, decor, collision and above-player layers; depth sorting; camera follow and fit | Walk behind roofs and trees correctly |
| F6 | Placeholder art generator behind the asset-key interface | Swap one placeholder file and the game shows it |
| F7 | Universal clock (UTC), day/night tint, lamp and window lights, weather hooks | Sky and lights follow the clock |
| F8 | Save system with version number, export and import | Close and reopen; everything is as left |
| F9 | PWA: manifest, service worker, offline cache | Works in airplane mode after first load |
| F10 | Audio engine: sound effects bus, music bus, mute | Door, step and UI sounds play; mute works |
| F11 | UI framework: sheets (Bag, Menu, Map, Select, Settings, Dialogue box) | Every sheet opens and closes cleanly |
| F12 | Dialogue system: JSON trees, choices, flags | An NPC conversation with a choice works |

### B. Block 1 content ("Lantern Row")

| ID | Task | Done when |
|---|---|---|
| B1 | Outdoor map about 30×24 tiles: street, park, fountain, lamps, trees, four entrances | Fully walkable, no stuck spots |
| B2 | Four interiors: **Home**, **Library**, **Boutique**, **Café** | Enter and exit each; props have collision |
| B3 | **5 NPCs** with daily schedules, simple pathfinding, dialogue by time of day | They visibly follow a daily routine |
| B4 | Economy: Coins, items, shop prices, Bag | Buy, own and see an item; coins persist |
| B5 | Character creator: skin, 4 hairstyles, hair colour, tops, hats, preview | Look is saved and shown everywhere |
| B6 | Library: 3 subjects × 5 facts, reading UI, capped daily reward, reading passport | Finish a subject and get a stamp |
| B7 | Creatures: 1 Glimmer, 1 Hummer (with tune), collection book | Both findable; tune plays |
| B8 | Speaking-template picker, preset phrases and emotes | Pick a template; phrases appear in chat bubbles |
| B9 | Onboarding: title screen, name, template, look, short tutorial hints | New save starts cleanly in under 2 minutes |
| B10 | Quiet rules (library whisper-only, music dims) | Behaviour changes on entering the library |

### C. Polish and test

| ID | Task | Done when |
|---|---|---|
| P1 | Transitions, footsteps, door sounds, day and night ambient music | Feels finished |
| P2 | Performance pass on a mid-range phone | Smooth 60 fps, no memory growth in 15 minutes |
| P3 | Settings: controls layout, sound, text size, reduce motion | All options persist |
| P4 | Bug-fix pass from play-test notes | No known blockers |
| P5 | 3-day play-test with a written checklist | Checklist passed |

## 5. Suggested order

F1 → F2 → F3 → F4 → F5 → F6 → F7 → F8 → B1 → B2 → F11 → F12 → B3 → B4 → B5 → B6 → B7 → B8 → B9 → B10 → F9 → F10 → P1–P5.

## 6. Not in Phase 1 (hooks only)

Jobs, relationships, dinner together, train journey, time machine, weather effects, competition, easter eggs, live players, monetization. Phase 1 only leaves clean extension points: an **era key** on assets, a **weather state**, a **stats object** per character, and the **RemoteFeed** controller.

## 7. Phase 1 definition of done

You can walk the whole block, enter all four buildings, talk to every NPC, earn and spend Coins, read in the library, collect both creatures, close and reopen the game with everything saved, and play with no internet.

## 8. Working agreement (suggested)

- One task at a time, in the order above.
- Claude hands over only the files that changed, as separate files.
- You test on your phones and report what is wrong; Claude fixes it.
- After each completed task, ask Claude to update the progress log below.

## 9. Progress log

| Task | Status | Notes |
|---|---|---|
| UI shell (console look, controls, sheets, layouts) | Done (prototype) | In `lantern-town.html` |
| F1 | Passed on desktop (60 fps); phone and Vercel check pending | `lantern-town-f1.zip` |
| F2, F3 | Delivered, waiting for your test | `lantern-town-project.zip` (full project, F1 to F3) |
| F4, F5, F6 | Delivered, waiting for your test | `lantern-town-project.zip` (full project, F1 to F6) |
| Map overlay with route guidance (extra) | Delivered, waiting for your test | Map button opens a corner map; pick a place to get a route and an arrow |
| F7 to P5 | Not started | |
