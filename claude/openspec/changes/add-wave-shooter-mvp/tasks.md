## 1. Project Bootstrap

- [x] 1.1 Initialize `package.json` with project metadata (name, version, license).
- [x] 1.2 Install dependencies: `three`, `howler`; dev dependencies: `vite`.
- [x] 1.3 Create baseline project structure: `src/`, `public/`, `public/assets/`, `index.html`, `vite.config.js`.
- [x] 1.4 Set up `index.html` with a `<canvas>` container and no-scroll body styles.
- [x] 1.5 Add an `src/main.js` entry point that creates a Three.js scene, camera, renderer, and a render loop that clears to a placeholder color.
- [x] 1.6 Configure Vite dev server and verify `npm run dev` serves a blank scene at localhost.
- [x] 1.7 Add a `.gitignore` (node_modules, dist, .DS_Store) and a minimal `README.md` describing dev commands.
- [x] 1.8 Create `src/config/constants.js` containing every constant defined in `design.md § Configuration Constants` (camera, input, player, weapon, aim, enemy, wave, scoring, VFX, arena, HUD scaling). Export named constants grouped by section. Every subsequent module MUST read from this module — no magic numbers scattered through gameplay code.
- [x] 1.9 Create `src/storage/storage.js` — a small facade exposing `get(key)`, `set(key, value)`, and `has(key)`. The facade MUST detect `localStorage` availability on init and fall back to an in-memory `Map` when storage is disabled, blocked, or throws. On fallback, emit a one-time event that the UI can surface as a "progress won't save this session" notice.

## 2. Asset Acquisition

- [x] 2.1 Download Kenney "Robot Pack", "Space Kit", "Blaster Kit", and "UI Pack" into `public/assets/`.
- [x] 2.2 Verify all asset files are CC0-licensed and the license text is preserved under `public/assets/LICENSES.md`.
- [x] 2.3 Produce `public/assets/manifest.json` mapping every asset slot from `design.md § D9 asset manifest` (`player`, `enemy.standard`, `enemy.pieces[]`, `weapon.blaster`, `cover.a..d`, `env.floor`, `env.wall`, `env.skybox`, `ui.heart`, `ui.reticle`, `ui.button`, and audio slots) to concrete `.glb`/`.wav`/`.png` filenames under `public/assets/`.
- [x] 2.4 Source free SFX (shoot, hit, enemy-death, player-damage, ui-click, ui-confirm, combo-connect, combo-triple, combo-rampage, wave-start, victory, defeat, pause-in, pause-out) from freesound.org or Kenney audio packs; place in `public/assets/sfx/` and register in the manifest.
- [x] 2.5 Implement a single asset loader facade using Three.js `GLTFLoader` for `.glb` models and standard fetch/Howler for audio/sprites. It resolves slot names via the manifest, logs developer-facing errors on missing files, and substitutes a tinted placeholder cube so the game does not crash on a missing asset.

## 3. Arena and Rendering Foundation

- [x] 3.1 Build the circular arena floor and wall geometry per `map-arena` spec using `ARENA_RADIUS` and `ARENA_CEILING_HEIGHT` constants.
- [x] 3.2 Apply a transparent glass material to boundary walls.
- [x] 3.3 Add a starfield skybox (either a textured inverted sphere or a Three.js `BackgroundTexture`).
- [x] 3.4 Place `ARENA_COVER_COUNT` (4) cover props at deterministic, non-symmetric, non-central positions.
- [x] 3.5 Define the 8 named enemy spawn points (`N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW`) at `ENEMY_SPAWN_RADIUS` and expose a resolver from name → world position/orientation.
- [x] 3.6 Add basic lighting (one directional + ambient) tuned to complement the Kenney low-poly style.
- [x] 3.7 Verify the arena renders at 60 fps with empty gameplay state on target hardware.

## 4. Player Character and Camera

- [x] 4.1 Add a player character mesh (Kenney robot or similar) at the spawn point, oriented along the default facing.
- [x] 4.2 Implement a third-person camera rig positioned behind and slightly above the character.
- [x] 4.3 Implement a camera spring that shortens distance when obstacles lie between camera and character.
- [x] 4.4 Verify the camera never clips through walls or cover across the full arena.

## 5. Input and Movement

- [x] 5.1 Implement pointer-lock acquisition on click of the canvas and handle release cleanly.
- [x] 5.2 Implement WASD movement along the ground plane relative to camera facing, with an instant-stop behavior on key release.
- [x] 5.3 Enforce the configured maximum speed on diagonal movement.
- [x] 5.4 Implement mouse-look yaw and pitch with a low default sensitivity and a configured pitch clamp.
- [x] 5.5 Wire the Escape key to toggle a paused state that freezes enemy AI, wave timers, and physics.
- [x] 5.6 On pointer-lock loss, automatically enter the paused state.
- [x] 5.7 Explicitly ensure Space, Shift, mouse-wheel, and right-click produce no gameplay actions.

## 6. Combat Core

- [x] 6.1 Implement left-click shoot with a configured fire rate cap on held-down firing.
- [x] 6.2 Implement raycast from the weapon muzzle through the aim direction to resolve hits against enemies and environment.
- [x] 6.3 Define head and body hitboxes on the robot enemy and resolve hit location per ray intersection.
- [x] 6.4 Apply distinct damage values for head vs body hits and track per-enemy health.
- [x] 6.5 Implement aim-assist head magnetism: within a configured cone and range, bias the effective ray direction toward the nearest enemy head, clamped by a maximum angular adjustment.
- [x] 6.6 Add a developer toggle (keyboard or URL param) to disable aim assist for self-playtest comparison.
- [x] 6.7 Emit a hit event carrying hit type (head/body/environment/miss), damage, and world position for downstream consumers (audio, VFX, scoring).

## 7. Enemy AI

- [x] 7.1 Implement a ground-robot actor with a simple state machine: spawn → approach → attack → damaged → death.
- [x] 7.2 Implement approach behavior: move toward player along the ground plane at wave-configured speed, avoiding walls and cover.
- [x] 7.3 Implement basic obstacle avoidance so robots do not wedge into walls or pile up on the same tile.
- [x] 7.4 Implement attack state with a telegraph window (visual glow / audio windup) before damage application.
- [x] 7.5 Apply 1 heart of damage to the player on a successful attack with a brief invulnerability cooldown on the player.
- [x] 7.6 Implement damaged reaction (flash / stagger) without changing the current behavior state.
- [x] 7.7 Implement death transition: stop AI updates, stop damage application, trigger disassembly VFX, despawn after configured delay.
- [x] 7.8 Enforce the maximum-concurrent-attackers cap so only N robots attack per interval.
- [x] 7.9 Enforce the minimum reaction delay on first sight so ambushes can't one-shot the player.

## 8. Wave System

- [x] 8.1 Create `src/waves/defaultWaves.js` with the exact 10-wave table from `wave-system/spec.md § Default wave configurations`. Include a validator function that asserts monotonic difficulty on load.
- [x] 8.2 Implement wave lifecycle: start wave → spawn enemies progressively → detect clear → rest interval → next wave (or victory).
- [x] 8.3 Implement wave start cue (HUD message + audio) at the beginning of each wave including wave 1.
- [x] 8.4 Implement rest-interval behavior: no spawns, countdown visible on HUD.
- [x] 8.5 Implement victory resolution when wave 10 is cleared.
- [x] 8.6 Implement defeat resolution when player hearts reach 0, regardless of wave.
- [x] 8.7 Enforce single-resolution-per-round so late events don't double-fire.
- [x] 8.8 Tune difficulty curve: ensure wave 10 enemy count > wave 1 and wave 10 speed multiplier ≥ wave 1, with a perceptible ramp between.

## 9. Scoring and Combo

- [x] 9.1 Implement round-score tracking, reset to 0 at round start. Base per-kill value is `50` (from `constants.js`).
- [x] 9.2 Implement combo tracker with a 3-second rolling window, resetting on timeout or round end.
- [x] 9.3 Award base × 1 on first kill, base × 2 on 2nd (CONNECT), × 2 on 3rd–4th (TRIPLE), × 3 on 5th+ (RAMPAGE).
- [x] 9.4 Emit combo events (CONNECT / TRIPLE / RAMPAGE) for HUD callouts and audio cues.
- [x] 9.5 Load stored high score via the storage facade (key `highScore`) on boot (default 0 if missing, transparently handling the in-memory fallback case).
- [x] 9.6 On round end, write new high score via the storage facade if the round score exceeds the stored value.
- [x] 9.7 Expose helpers to read current score, high score, and combo state for the HUD.

## 10. Audio

- [x] 10.1 Build an audio registry using Howler.js that preloads all required clips on main-menu display.
- [x] 10.2 Implement audio unlock on first user gesture; before unlock, `play()` is a silent no-op.
- [x] 10.3 Wire combat audio: shoot on fire, hit on confirmed hit, enemy-death on death, player-damage on heart loss.
- [x] 10.4 Wire UI audio: ui-click on button press, ui-confirm on name submit and start.
- [x] 10.5 Wire wave audio: wave-start on each wave begin, victory on wave 10 clear, defeat on hearts-zero.
- [x] 10.6 Curate the defeat clip to be neutral/positive in tone (no somber dirge), matching the "try again" framing.
- [x] 10.7 Implement pause audio: pause-in on entering pause, pause-out on resume; attenuate or mute ambient during pause.

## 11. Visual Effects

- [x] 11.1 Implement muzzle flash at the weapon muzzle for a short duration, oriented along weapon forward.
- [x] 11.2 Implement pooled hit particles spawned at the impact position along the surface normal.
- [x] 11.3 Implement floating damage numbers animating upward and fading, with a distinct style for head shots.
- [x] 11.4 Implement robot disassembly on death: replace mesh with piece meshes, apply outward impulses, simulate fall and rotation, then fade or despawn.
- [x] 11.5 Implement small camera recoil on each shot with a bounded peak and smooth return.
- [x] 11.6 Implement full-screen flash on RAMPAGE combo event.
- [x] 11.7 Implement red damage vignette and directional damage indicator (screen-edge arc pointing toward damage source) on player hit.
- [x] 11.8 Verify that no effect at any point renders blood, gore, or human casualty imagery.

## 12. HUD

- [x] 12.1 Build a DOM-overlay HUD layer (CSS-styled HTML elements above the `<canvas>`) that does not interfere with pointer lock.
- [x] 12.2 Render hearts row (3 slots) reflecting the current hearts count, with a "heart lost" animation on damage.
- [x] 12.3 Render the current round score prominently with a bounce/flash animation on change.
- [x] 12.4 Render the current wave number and remaining-enemy count.
- [x] 12.5 Render a rest-interval indicator with upcoming wave number during rest.
- [x] 12.6 Render the minimap/radar showing player position and orientation plus live enemy markers, scaled to arena bounds.
- [x] 12.7 Render the player name near the hearts (or hide if no name saved).
- [x] 12.8 Render transient combo callouts (CONNECT / TRIPLE / RAMPAGE) with weight escalating by tier and fade-out animation.
- [x] 12.9 Add a lint-style guard or centralized copy module ensuring "GAME OVER" and equivalents cannot be rendered anywhere in the HUD, pause, or result screens.

## 13. Menus and Name Flow

- [x] 13.1 Implement the first-launch name-entry modal shown only when the storage facade reports no `playerName` entry.
- [x] 13.2 Validate non-empty name submission; reject whitespace-only; persist via the storage facade on confirm.
- [x] 13.3 Implement the main menu: shows high score, player name, and a primary "Start" action.
- [x] 13.4 Implement a settings entry on the main menu allowing the player to edit the saved name.
- [x] 13.5 Implement the pause overlay with "Resume" and "Quit to Menu" actions.
- [x] 13.6 Implement the result screen:
  - Shows "{name} 得 {score} 分!" framing.
  - Shows historical high score.
  - Shows "New Record!" indicator when appropriate.
  - Primary action: "再来一次" (Play Again) that restarts a round without returning to menu.
  - Secondary action: return to main menu.
- [x] 13.7 Ensure the result screen copy differs appropriately between victory ("打通全部10波!") and defeat (neutral framing), but neither path ever uses "GAME OVER."

## 14. Integration and Tuning

- [x] 14.1 Wire all subsystems together in `src/main.js` into a single game loop with clear init, update, and render phases.
- [x] 14.2 Implement the global paused flag that short-circuits updates to enemies, waves, timers, particles, and physics while keeping render alive.
- [x] 14.3 Playtest full round flow: main menu → name → play → die or win → result → play again, verifying no dead-end states.
- [ ] 14.4 Tune mouse sensitivity, aim-assist strength, enemy speeds, and damage values against real 7-year-old play.
- [ ] 14.5 Profile the 10th wave under worst-case particle load on target hardware; confirm sustained 60 fps.

## 15. Quality Gates

- [x] 15.1 Verify pause entry and exit leave no orphaned timers or ghost enemies moving during pause.
- [x] 15.2 Verify pointer-lock loss reliably auto-pauses from any gameplay moment.
- [ ] 15.3 Verify `localStorage` persistence of name and high score across page reloads; verify that private/incognito sessions and disabled-storage scenarios fall back to the in-memory store cleanly and surface the "progress won't save this session" notice exactly once per session.
- [ ] 15.4a Verify HUD layout at 1280×720, 1440×900, 1920×1080, and 2560×1440: no element clipped, no overlap, reticle unobstructed.
- [x] 15.4 Verify that all audio clips play on first user gesture and not before.
- [x] 15.5 Verify no asset attribution requirement is violated (CC0 only) by scanning `public/assets/LICENSES.md`.
- [ ] 15.6 Manual smoke test: full 10-wave victory run and a forced defeat run both reach the result screen and offer replay.

## 16. Dev UX

- [x] 16.1 Add a small `DEV` banner or query-parameter-gated overlay showing FPS, current wave, and enemy count (hidden in production).
- [x] 16.2 Expose a dev cheat (URL param or hidden key) to force-set current wave for rapid iteration on later waves.
- [x] 16.3 Expose a URL-parameter override hook so a developer can swap in an alternate waves array for a single session without editing defaults.
- [x] 16.4 Document dev workflow, asset locations, `constants.js` tuning knobs, storage fallback behavior, and dev cheats in `README.md`.
