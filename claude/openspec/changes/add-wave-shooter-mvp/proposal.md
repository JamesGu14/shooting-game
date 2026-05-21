## Why

A dad wants to build a 3D browser-based shooter that his 7-year-old son (who currently only plays Snake) can play and enjoy for several months. Off-the-shelf FPS games are too violent, too complex, or not tuned for a child's motor skills and cognitive load. This change delivers an MVP that establishes a robot-themed, age-appropriate wave shooter with a minimum-viable control scheme, kid-friendly feedback loops, and Snake-like "one more round" replayability.

The MVP covers the first 4 weeks of development (Phase 1 + Phase 2). Content unlocks, bosses, and cosmetic progression (Phase 3) are explicitly out of scope for this change and will be proposed separately once the son has played the MVP and we observe what actually holds his attention.

## What Changes

- Introduce a new browser-based game project using Three.js, Vite, and Howler.js.
- Ship a single-map, single-weapon, single-enemy-type wave shooter playable end-to-end.
- Player controls limited to **WASD + mouse look + left-click shoot + Esc pause** — no jump, crouch, reload, or weapon switching.
- Third-person camera (TPS) so the child can see and identify with his own character.
- 10-wave round structure with a 5-second rest between waves; round ends on either full clear (victory) or health depleted (defeat).
- 3-heart health model where each kill restores 1 heart (capped at 3), rewarding accuracy over survival camping.
- Medium-strength aim assist that magnetizes the reticle toward enemy head when close, plus large hitboxes and deliberately weak AI, so a 7-year-old feels competent without perceiving the assist.
- Full-sensory hit feedback: muzzle flash, hit particles, damage numbers, audio, HUD flicker, and combo callouts ("CONNECT!" / "TRIPLE!" / "RAMPAGE!") on a 3-second chain window.
- Robot "disassembly" death: physics-driven break-apart with no blood and no human casualties.
- Single map: a small circular space station with glass walls and a starfield skybox, spawning the player at center and robots at perimeter points.
- Player enters a name on first launch; name persists via `localStorage` and appears in HUD and result screen.
- Result screen framed as **"[Name] scored X! Play again?"** — the string "GAME OVER" is forbidden anywhere in the UI.
- Highest score persists via `localStorage` and is visible on the main menu.
- Minimap/radar in the corner so the child always knows where enemies are and which direction he is facing.
- Kenney.nl low-poly cartoon assets (CC0) for all models; no custom art pipeline in MVP.

## Capabilities

### New Capabilities
- `player-controls`: TPS camera, WASD movement, mouse look, click-to-shoot, pause, mouse sensitivity tuned low for a child.
- `combat-system`: Raycast hit detection, aim assist (head magnetism within a close range), damage application, and per-shot hit resolution.
- `wave-system`: 10-wave round lifecycle with spawn rules, per-wave difficulty ramp, rest intervals, and victory/defeat resolution.
- `enemy-ai`: Ground-robot behavior — spawn, pathfind toward player, attack within range, take damage, and trigger disassembly on death.
- `scoring`: Per-kill score, 3-second combo chain with multipliers (x2/x3), local persistence of all-time high score.
- `hud`: In-game overlay showing hearts, score, current wave progress, minimap, player name, and combo callouts.
- `result-screen`: End-of-round summary — current score, new-high indicator, historical high, and "play again" action — plus main-menu surface and first-launch name entry.
- `audio`: Registry and playback of shoot, hit, kill, damage, UI, combo, wave-start, victory, and defeat sounds via Howler.js.
- `visual-effects`: Muzzle flash, hit particles, damage numbers, disassembly break-apart, minor camera recoil, and combo screen flash.
- `map-arena`: Space-station arena — geometry, cover props, glass walls with starfield skybox, player spawn, and enemy spawn points.

### Modified Capabilities
_None — this is a greenfield project with no existing specs._

## Impact

- **Repository structure**: Initializes a full project tree (`src/`, `public/`, `index.html`, `vite.config.js`, `package.json`). No prior source code to reconcile.
- **Dependencies**: Adds `three`, `howler`, and `vite` (dev). No backend, no database, no auth.
- **Assets**: Downloads and redistributes selected Kenney.nl packs (robots, space kit, weapons, UI) under CC0 license into `public/assets/`.
- **Persistence**: `localStorage` only — keys for `playerName`, `highScore`. No external storage.
- **Deployment**: Runs locally via `vite dev`; optionally shippable as a static build to Vercel or any static host. No server requirements.
- **Target platform**: Desktop browser (Chrome / Safari on macOS primarily). Mobile and gamepad are explicitly out of scope for MVP.
- **Target resolution**: Minimum supported 1280×720; design target 1920×1080. HUD uses responsive units (`vh` / `vw` / `rem`) so layout remains correct across the supported range.
- **Graceful storage degradation**: If `localStorage` is unavailable (private browsing, quota exceeded, policy-disabled), the game continues to run using an in-memory store for player name and high score, and shows a single non-blocking notice that progress will not persist across reloads.
- **Performance budget**: Must sustain 60 fps on a modern MacBook in Chrome with all effects active.
- **Accessibility note**: Game requires pointer lock and mouse precision — unsuitable as-is for keyboard-only or motor-impaired players. Revisit in a later change if needed.
- **Known deferrals (future changes)**: Unlock progression, multiple weapons, multiple maps, multiple enemy types, bosses, hats/cosmetics, dad-only admin config, and rivalry leaderboard.
