# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

`机器人大战` ("Robot Wars") — a kid-friendly 3D wave shooter built with Three.js (r170), Vite 6, and Howler.js. Vanilla JS modules, no TypeScript, no framework. Single-page browser game; no server-side code.

## Commands

```bash
npm install
npm run dev      # vite dev server on http://localhost:3000 (auto-opens browser)
npm run build    # production build → dist/ (sourcemaps on)
npm run preview  # serve the built dist/
```

There is no test suite, linter, or formatter configured. Don't invent commands for them.

## URL dev flags (parsed in `src/main.js`)

- `?dev=1` — show FPS / wave / enemy-count overlay
- `?wave=N` (1–10) — start the round at wave N
- `?noaim=1` — disable aim assist for the session

In dev mode (`import.meta.env.DEV` or `?dev=1`), **Ctrl+1..9** during a round jumps to that wave (clears current enemies/VFX first).

## Architecture

`src/main.js` is the composition root and the game loop. It owns the Three.js `scene`, `renderer`, the `menuCamera` (used while the menu is up), and orchestrates all subsystems. Subsystems are deliberately decoupled — they communicate through callbacks set in `main.js` (`combat.onHit`, `waveSystem.onEvent`, `player.onDamaged`, etc.), not by importing each other.

Game state machine lives in `main.js` as a single `gameState` string: `menu | playing | paused | result`. `initRound()` constructs per-round systems (`Player`, `CombatSystem`, `VFXSystem`, `WaveSystem`); `teardownRound()` disposes them. The menu uses its own camera so the arena renders behind the menu before a round starts.

Subsystem responsibilities:

- `arena/Arena.js` — static geometry (floor, walls, cover) and spawn-point queries.
- `player/Player.js` — owns the gameplay `PerspectiveCamera`, movement, hearts/invuln, hit reactions. `player.camera` is what `CombatSystem` and `VFXSystem` read.
- `input/InputManager.js` — pointer lock, mouse look deltas, WASD state. Lock loss is tracked in `main.js` via `lockLossTimer` to auto-pause.
- `combat/CombatSystem.js` — hitscan raycasts, aim-assist cone, head vs body hitbox, fires `onHit`/`onMiss`/`onShoot` callbacks. Holds a reference to the current `enemies` array via `setEnemies()`.
- `enemy/Enemy.js` — per-enemy AI, HP, attack telegraph, death/disassemble hook (`onDisassemble`).
- `waves/WaveSystem.js` + `waves/defaultWaves.js` — wave pacing; emits events (`wave-start`, `spawn-request`, `victory`, `defeat`) consumed by `main.js`, which actually constructs `Enemy` instances. The WaveSystem itself never creates enemies.
- `vfx/VFXSystem.js` + `vfx/Disassembly.js` — muzzle flashes, hit particles, damage numbers, bullet trails, hit-stop, damage vignette, rampage flash. Disposed and recreated per round.
- `hud/HUD.js`, `hud/Scoring.js` — DOM-based HUD in `#hud-layer`; combo/score logic separate from rendering.
- `menus/MenuSystem.js` — DOM menus in `#ui-layer`.
- `audio/AudioSystem.js` — Howler wrapper; named SFX slots (`shoot`, `hit`, `hurt`, `wave-start`, `combo-*`, etc.).
- `storage/storage.js` — `localStorage` wrapper with in-memory fallback when storage is unavailable.
- `utils/assets.js` + `config/assetsManifest.js` — GLB/WAV loading with tinted-cube placeholder fallback so the game runs even with assets missing.

## Tuning

**All gameplay numbers live in `src/config/constants.js`** — single source of truth. Camera, player, weapon, aim-assist, enemy, wave, scoring, VFX, and arena values are all there. Prefer adjusting constants over editing gameplay code.

Note: hearts regenerate on kill (`PLAYER_KILL_HEART_RESTORE`, wired in `main.js` `onHit` → `player.restoreHeart()`). This is intentional for the kid-friendly difficulty curve, not a bug.

## Assets

Kenney CC0 packs live under `public/assets/` (`models/*.glb`, `sfx/*.wav`), mapped by `public/assets/manifest.json` / `src/config/assetsManifest.js`. Missing assets degrade to tinted placeholder cubes — do not add hard failures for missing assets.

## Conventions specific to this codebase

- ES modules only (`"type": "module"`). All imports use explicit `.js` extensions.
- Distances are meters, times are seconds, angles are degrees in constants (converted to radians at use site — see `constants.js` header).
- Per-round systems must be disposed in `teardownRound()`; if you add a new one, wire its dispose there or you'll leak Three.js resources across rounds.
- Subsystems push state to `main.js` via callbacks; don't add cross-subsystem imports.
- DOM HUD/menu layers are `#hud-layer` (pointer-events: none) and `#ui-layer` (pointer-events on children only) — see `index.html`.

## OpenSpec

`openspec/` holds spec-driven change proposals (currently `add-wave-shooter-mvp`). If a change is non-trivial, check there for prior context before implementing.
