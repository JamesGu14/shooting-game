## Context

Greenfield browser game, single developer (the dad), single user (a 7-year-old son). The project has no existing code, no existing patterns to conform to, and no team to coordinate with. The primary constraints are not scale or security; they are **the player's age** and **the developer's time budget** (~4 weeks to MVP).

Key human constraints shaping every decision:
- **Player motor skills**: Small-muscle precision is limited. Multi-key chords are hard. Rapid target switching is hard.
- **Player cognition**: Spatial reasoning in 3D is immature. Reading is nascent. Any modal text, menu, or multi-step flow is a potential blocker.
- **Player emotional band**: Frustration tolerance is low. "GAME OVER" is a play-killer. Every loss must be reframed as an invitation to try again.
- **Developer's hidden goal**: This is also a father-son artifact — the MVP must leave room to weave in personal touches (the child's name, his handwriting, personal Boss names) in subsequent changes.

Technical constraints:
- **Runtime**: Modern desktop browser (Chrome / Safari on macOS). No mobile, no gamepad, no VR.
- **Performance**: 60 fps target on an M-series MacBook.
- **Persistence**: Browser-only (`localStorage`). No backend.
- **Assets**: CC0 / free-for-commercial-use only. Kenney.nl is the primary source.
- **Budget**: Zero dollars. No paid services, no paid assets.

## Goals / Non-Goals

**Goals:**
- A 7-year-old can open the game in a browser and begin playing within 30 seconds of first launch (name entry + start).
- Every round ends in a result screen that invites another try, regardless of win or loss.
- The feel of "shooting a robot" is satisfying across visual, audio, UI, and numeric channels simultaneously.
- The game does not rely on reading skill beyond simple labels ("Play", a name field, score digits, wave number).
- The codebase is structured so Phase 3 content (new weapons, maps, enemies, bosses, cosmetics) can be added as data-driven configuration rather than code rewrites.
- All gameplay is deterministic given inputs (no hidden RNG in critical paths beyond spawn jitter) so bugs are reproducible.

**Non-Goals:**
- Multiplayer, networking, or any online feature.
- Mobile, touchscreen, or gamepad input.
- Accounts, authentication, or server-side persistence.
- Advanced graphics (shadows, GI, post-processing beyond a simple bloom/flash).
- Localization (game text is a mix of English labels and Chinese narrative; full i18n is deferred).
- Anti-cheat, telemetry, analytics.
- Configurable controls / remap menu in MVP.
- Performance targets below 60 fps — the game must feel smooth, not "playable but choppy."

## Decisions

### D1. TPS camera over FPS

**Decision**: The camera is third-person, positioned behind-and-above the player character, looking at the character's back.

**Why**: FPS causes disorientation in young children because they lose their body reference. TPS keeps the character visible at all times, giving the child a persistent spatial anchor and letting him see his own customization (name tag, later: hats).

**Alternatives considered**:
- FPS: Rejected — higher dizziness risk, worse spatial grounding.
- Top-down / isometric: Rejected — would change the genre entirely and lose the "shooter" feel the dad wants to share.

### D2. Minimum control surface — four inputs total

**Decision**: Only W/A/S/D, mouse look, left-click shoot, and Esc pause. No jump, crouch, reload, sprint, weapon switch, interact, or ability keys.

**Why**: Each additional input is a load on working memory and small-muscle coordination. The designed moment-to-moment loop is "move and shoot," so the input surface should contain exactly those verbs and nothing else. Additions come later, post-playtest, only if missing.

**Alternatives considered**:
- Adding Space for jump: Rejected for MVP — introduces Z-axis platforming mistakes (falls, ledges) that a 7-year-old finds frustrating.
- Mouse wheel for weapon switch: Deferred to Phase 3 when a second weapon actually exists.

### D3. 3 hearts with kill-restore-heart

**Decision**: Health model is 3 discrete hearts. Each robot kill grants +1 heart (capped at 3). Taking damage removes 1 heart; 0 hearts ends the round.

**Why**: Discrete hearts are legible at a glance (three icons, not a percentage bar). Kill-restores-heart turns offense into defense: playing well literally keeps him alive. This mirrors the Snake dynamic of "don't crash = keep going," but with agency.

**Alternatives considered**:
- 100 HP with passive regen: Rejected — bar is harder to parse, passive regen teaches "hide and wait," which is anti-fun.
- Single hit = death: Rejected — too punishing for the target player; would make Wave 1 uncompletable if he mispositions.

### D4. Medium aim assist (head magnetism)

**Decision**: When the reticle is near an enemy head within a defined cone (angle + range), it is gently biased toward the head. The bias is capped so the player is still steering; it does not become auto-aim.

**Why**: A 7-year-old's mouse precision is below the threshold needed to reliably land head shots. Without assist, the game feels broken ("I'm aiming at him and nothing happens!"). Full auto-aim strips away all skill growth. Medium magnetism hides the gap without removing the game.

**Alternatives considered**:
- No aim assist: Rejected — playtest prediction is high frustration.
- Full auto-aim: Rejected — removes agency and skill-growth arc over the project's multi-month horizon.
- Hitbox-only inflation: Kept as a supplemental mechanism on top of magnetism — both are used.

### D5. 10-wave round with dual-termination

**Decision**: Each round is exactly 10 waves. Round ends on either (a) wave 10 cleared → VICTORY, or (b) hearts hit 0 at any time → DEFEAT.

**Why**: Fixed structure gives a horizon — "I only need to survive 10 waves." A 7-year-old needs reachable milestones. 10 is short enough to complete in one sitting (2–3 minutes) but long enough to have a difficulty arc. The victory condition is essential; "play until you die" loops feel punishing to children who never reach a win state.

**Alternatives considered**:
- Endless waves (like vampire survivors): Rejected — no natural completion feeling.
- Time-based (2-minute timer): Rejected — reading a clock and racing against it is added cognitive load.

### D6. Space-station map for MVP

**Decision**: Single circular arena with glass walls and a starfield skybox. Player spawns center; enemies spawn at perimeter points; 3–5 cover props scattered between.

**Why**: Circular geometry has no "wrong direction" — all sides are equivalent. Glass walls make the boundary visible (so the child can see he can't fall off) while keeping visual openness. The space/robot theme is internally consistent — a castle full of robots would feel wrong; a space station full of robots explains itself.

**Alternatives considered**:
- Rectangular warehouse: Rejected — corners create blind spots and asymmetric play.
- Outdoor field: Rejected — unbounded feel; kid wanders, loses orientation.
- Multi-level building: Rejected — platforming and verticality add frustration.

### D7. Robot disassembly death (no blood)

**Decision**: On death, robots break apart into their constituent pieces (head, torso, limbs), which are given impulse away from the hit direction and simulate under gravity until settling, then fade out after ~1 second.

**Why**: Avoids violence cues entirely (no blood, no screams). Reinforces the robot theme (they're machines; they come apart mechanically). Produces a high-value "punchy" kill feel without any gore. Physics chunks are also visually expressive (a satisfying tumble), which gives the kill moment its own small choreography.

**Alternatives considered**:
- Fade out: Rejected — anticlimactic, gives no "I did that" feel.
- Explosion: Considered as a secondary variant for later; too flashy as default.
- Rigid topple animation: Rejected — one canned animation gets stale fast; physics yields variety.

### D8. Three.js + Vite + Howler.js

**Decision**: Three.js for rendering, Vite for dev/build, Howler.js for audio. No physics engine; collisions done by hand with raycasts and sphere checks. No game framework on top (no ECS library, no PlayCanvas, no Babylon).

**Why**:
- **Three.js**: Mature, well-documented, Mac-friendly, CC0-asset-friendly, no plugin system to fight. The dad doesn't know Three.js deeply yet but tutorials are abundant.
- **Vite**: Zero-config HMR, fast iteration. Critical when a tired parent has only 1–2 hours an evening.
- **Howler.js**: Abstracts Web Audio enough that "play this clip" is one line. No DSP needs in MVP.
- **No physics engine**: Ammo/Cannon add build-size and complexity that this game doesn't need. Death ragdoll is the only physics-needing feature, and can be a hand-rolled verlet/impulse system per chunk.
- **No game framework**: For a 4-week MVP with 10-ish systems, a framework is more to learn than it saves.

**Alternatives considered**:
- Unity WebGL: Rejected — heavy runtime, slow hot reload, deploy-size issues for a browser-first game.
- Godot Web export: Rejected — the dad is more comfortable with JavaScript than GDScript, and Three.js code is more portable.
- PlayCanvas: Rejected — hosted editor ties the project to an external service; Three.js code is fully owned.
- Babylon.js: Reasonable alternative; Three.js chosen for larger community/tutorial base.

### D9. Kenney.nl CC0 assets, no custom art

**Decision**: All models, textures, and UI sprites come from Kenney.nl packs (Robot Pack, Space Kit, Blaster Kit, UI Pack). No custom modeling in MVP.

**Why**: Art is the biggest time sink for one-person games. Kenney's packs are unified in style (low-poly, bright, kid-friendly), CC0 (no attribution burden), and of production quality. Staying fully Kenney also enforces visual consistency — everything looks like it belongs in the same universe.

**Alternatives considered**:
- Custom Blender models: Rejected — would add weeks per asset.
- Mixamo for animations: Kept as an option for player character animations if Kenney rigged models lack what we need.
- AI-generated 3D: Rejected — quality insufficient for this style, and not CC0-safe.

**Asset slot manifest**: Kenney packs contain many variants; MVP commits to one per role. Actual filenames vary by pack revision, so each slot below specifies the pack + role; the canonical filenames are captured in `public/assets/manifest.json` during the asset-acquisition task.

| Slot | Pack | Role | Animation status |
|------|------|------|------------------|
| `player` | Robot Pack | Player character model (choose a friendly-looking robot, distinct color from enemies) | Static mesh — movement simulated via translation + yaw + small Y-axis bobbing |
| `enemy.standard` | Robot Pack | Ground robot enemy (visually distinct color/silhouette from player) | Static mesh — same bobbing-while-moving treatment |
| `enemy.pieces` | Robot Pack | Disassembly chunks (head, torso, 2 arms, leg/base) for death VFX | Static sub-meshes; pieces driven by hand-rolled impulse physics |
| `weapon.blaster` | Blaster Kit | Player's single held weapon | Static; muzzle-flash anchored to a named child node |
| `cover.a` / `cover.b` / `cover.c` / `cover.d` | Space Kit | Four arena cover props (crate, barrel, console, etc.) | Static |
| `env.floor` | Space Kit (or engine-generated) | Arena floor plane | n/a |
| `env.wall` | Space Kit (or engine-generated) | Glass boundary wall | n/a |
| `env.skybox` | Free starfield CC0 source or procedural shader | Starfield background | n/a |
| `ui.heart` / `ui.reticle` / `ui.button` | UI Pack | HUD and menu sprites | n/a |

**Animation constraint**: Kenney's Robot Pack ships as **static meshes without skeletal rigs** (verified visually — these are deliberately low-poly props). MVP therefore does NOT attempt skeletal animation for robots. Movement is implied by translation + facing rotation + a low-amplitude sine bob on the Y axis scaled by speed. Attack telegraph is a material tint (emissive flash) and a small Z-axis forward lunge, not a swung-arm animation. If a later phase wants richer enemy animations, rigging can be added to specific robots via Mixamo auto-rig or equivalent.

### D10. Data-driven wave configuration

**Decision**: Each wave is defined by a JSON object: `{ enemyCount, enemyType, spawnInterval, spawnPoints, speedMultiplier }`. The `wave-system` module reads a list of these at round start.

**Why**: Phase 3 (to come) will add new enemy types, new difficulty curves, possibly per-map wave lists. Hard-coding wave logic now would force a rewrite later. Data-driven design is the single most important scalability decision for the project's 12-week horizon.

**Alternatives considered**:
- Hard-coded `if wave == 3` branches: Rejected — creates a maintenance mess after Wave 5.
- Fully procedural generation: Rejected — loss of deliberate difficulty tuning; unpredictable for playtesting.

### D11. No "GAME OVER" — result framing

**Decision**: The string "GAME OVER" (or its equivalents in Chinese/English) is forbidden in all UI copy. The end-of-round screen always opens with `"{playerName} 得 {score} 分!"` and its primary CTA is always "再来一次" (Play Again), whether the round was won or lost.

**Why**: Research and observation say that a child's motivation to retry is fragile. The framing of loss as loss triggers quit behavior. Framing the same event as a score achievement with an invitation keeps engagement high.

**Implementation note**: Enforce this at the UI layer via a lint rule or a single "end screen" component that cannot render a failure message — the caller passes a score, and the component composes the text.

### D12. Player name persistence and visibility

**Decision**: On first launch, show a single-field modal asking for the player's name. Save to `localStorage.playerName`. The name is displayed in the HUD (subtle, top-left or near hearts), the pause screen, and the result screen ("豆豆 得 28 分!"). Name is editable later from a main-menu "Settings" entry — one field, no other settings — kept simple.

**Why**: This is the primary emotional hook. Seeing your own name associated with your high score is the single biggest driver of ownership for a young player. Implementation cost is trivial; psychological cost of omitting it is large.

### D13. Combo system with 3-second chain window

**Decision**: Each kill starts/extends a 3-second "combo timer." The 2nd kill within that window is labeled `CONNECT!` (x2 per-kill score), 3rd–4th `TRIPLE!` (x2, kept), 5th+ `RAMPAGE!` (x3). If the timer expires without a kill, the combo resets.

**Why**: Adds a layer of micro-strategy ("if I can chain, I score more") that rewards skill growth without being required to play the game. For a player who has only ever played Snake, "multipliers" is a graspable new concept and a reason to keep coming back after the base loop gets familiar.

### D14. HUD rendered as DOM overlay

**Decision**: All HUD elements (hearts, score, wave indicator, minimap, combo callouts, reticle, damage vignette) are rendered as DOM nodes layered above the `<canvas>`, styled with CSS, rather than rendered inside the Three.js scene.

**Why**: DOM + CSS is the standard for web game HUDs. It enables responsive scaling via `vh`/`vw`/`rem`, easy text rendering, CSS animations, and straightforward pointer-lock coexistence (DOM events work independently). Three.js text rendering (CanvasTexture) adds unnecessary complexity for MVP.

### D15. Asset format `.glb` with `GLTFLoader`

**Decision**: All 3D assets (Kenney Robot Pack, Space Kit, Blaster Kit) are loaded in `.glb` format via Three.js `GLTFLoader`. The asset loader facade resolves slot names to `.glb` file paths through the manifest.

**Why**: `.glb` is the modern Khronos standard; Kenney's newer packs ship `.glb` natively; it bundles geometry, materials, and named child nodes in a single file (useful for anchoring muzzle-flash nodes). Vite requires zero extra config to import from `three/examples/jsm/loaders/GLTFLoader.js`.

### D16. Minimap is rotating (player-forward-up)

**Decision**: The minimap renders with the player's current facing direction always at the top of the circular radar. Enemy markers are plotted relative to the player's position and rotation.

**Why**: For a 7-year-old with immature spatial reasoning, "the direction I'm looking is up" is more intuitive than a fixed North-up map. It creates a direct 1:1 mapping between screen space and map space—an enemy on the right edge of the screen appears on the right edge of the minimap.

### D17. Base score raised to 50 per kill

**Decision**: `SCORE_BASE_PER_KILL` is set to `50` (was `1`). Combo multipliers remain x2 / x3, producing per-kill values of 50 / 100 / 150.

**Why**: A child who has only played Snake has no reference for "1 point = good." Larger numbers create a stronger sense of achievement. A full round now scores in the mid-to-high thousands, which feels more like a "real game" to a young player. The value is still a single constant in `constants.js` and can be retuned in minutes.

### D18. Audio clips distributed as `.wav`

**Decision**: All SFX clips are kept in `.wav` format as provided by Kenney / freesound sources. Howler.js loads them directly with no transcoding step.

**Why**: Web Audio API and Howler.js support `.wav` flawlessly across all target browsers (Chrome / Safari / Firefox). The total clip count for MVP is small (~15 short effects), so file size is not a concern. Removing a transcode step speeds up asset acquisition. If build size becomes a concern later, batch conversion to `.mp3` is trivial.

## Risks / Trade-offs

- **Risk: TPS camera clipping through walls in a small arena** → Mitigation: use a camera spring that shortens distance when an obstacle is between camera and character; never let the camera penetrate walls. Test early with the space-station geometry.
- **Risk: Aim assist feels "wrong" to the developer testing as an adult** → Mitigation: tune against the actual 7-year-old, not against the dad's instincts. Add a dev-only toggle to disable assist for self-playtest comparison.
- **Risk: 60 fps slip on a fully-loaded 10th wave with many particles** → Mitigation: cap concurrent enemies per wave, pool particle systems (no per-shot allocation), and keep the draw-call count down by reusing robot materials. Profile on the target machine at wave 10 before Phase 2 ships.
- **Risk: Hand-rolled disassembly physics looks janky** → Mitigation: keep it intentionally stylized (chunks with arbitrary spin, not realistic tumbling). If it still looks bad, fall back to a scripted pre-animated break (Blender or Kenney's pre-shattered meshes) rather than importing a physics engine.
- **Risk: Audio lag on first sound play in Chrome** → Mitigation: preload all clips during the main-menu screen; don't autoplay audio until the first user click (browser autoplay policy).
- **Risk: The child doesn't actually enjoy 3D shooting and this is all dad-projection** → Mitigation: Phase 1 ships a stripped-down playable (week 2) specifically so he can try it before Phase 2 is built. If he bounces off, we pivot or scrap before sinking Phase 2 time.
- **Risk: Gameplay is too easy with aim assist + kill-restore-heart** → Mitigation: difficulty ramp is tuned so waves 8–10 overwhelm a casual player. Expose `difficultyMultiplier` as a JSON knob so the dad can retune without a code change.
- **Risk: Pointer lock lost unexpectedly (tab switch, Esc in wrong context)** → Mitigation: on pointer-lock loss, automatically enter pause state rather than confusing "camera stopped moving" bugs.
- **Trade-off: No physics engine means disassembly and enemy collision are hand-rolled** → Accepted. The simplicity of this game doesn't justify the engine weight. If a future change needs real physics (e.g., throwable grenades), we revisit then.
- **Trade-off: localStorage means scores are lost if the browser is cleared** → Accepted for MVP. Not worth a backend. Phase 3 may revisit with a simple JSON-file export/import.
- **Risk: localStorage unavailable (private mode, disabled, quota exceeded)** → Mitigation: wrap all storage access in a facade that falls back to an in-memory `Map` when `localStorage` throws or is absent; surface a small, dismissible HUD notice ("Progress won't save this session") on fallback. Never let a storage failure crash the game.
- **Risk: Asset load failure (network issue, missing file, format not supported)** → Mitigation: fail loudly in dev (console error with slot name + expected path) and fail gracefully in production by substituting a visible placeholder (tinted cube) so the game still runs and the missing asset is visually obvious. Load every slot through a single loader facade so error handling is centralized.
- **Risk: Audio preload failure on a specific clip (codec, missing file)** → Mitigation: Howler.js surfaces per-clip load errors; log them, register the clip as a no-op in the registry, and continue. One silent effect is preferable to a crash.
- **Risk: HUD layout breaks at non-standard aspect ratios** → Mitigation: use `vh`/`vw`/`rem` everywhere, anchor each HUD element to a corner rather than absolute pixels, and QA at 1280×720, 1440×900, 1920×1080, and 2560×1440 before shipping Phase 2.
- **Trade-off: Kenney art style limits visual differentiation from other Kenney-built games** → Accepted. Consistency and zero-art-time dominate novelty in MVP. Custom art can come later if the project lives long enough.

## Migration Plan

Not applicable — this is a greenfield project with no prior version to migrate from.

First-time setup once tasks are complete:
1. `npm install` to pull Three.js / Vite / Howler.js.
2. Download listed Kenney packs into `public/assets/` (manual step — checksums or a script will be produced in tasks).
3. `npm run dev` to launch the dev server and open the browser.

## Open Questions

- **Should there be any BGM during gameplay, or only SFX?** Background music adds atmosphere but can also make a 7-year-old tune out. Default current position: no BGM during waves, quiet ambient track on main menu only. Revisit after playtest.
- **Reticle style**: Classic crosshair, dot, or a friendlier reticle (circle with small inner marks)? Leaning toward a large, readable crosshair with subtle color change on hit confirmation. Finalize during UI implementation.
- **Final game name**: Placeholder `机器人大战` throughout. Son will name the game near the end of Phase 2 per the plan; until then all code/UI uses the placeholder.

## Configuration Constants

All tunable gameplay numbers live in a single `src/config/constants.js` module so they can be adjusted without code changes elsewhere. The table below gives the **starting defaults** for MVP and the **tunable ranges** the dev UI / dev cheats may sweep. These values MUST be considered the authoritative defaults unless a later change supersedes them.

**Units**: distance in world units (1 unit ≈ 1 meter), time in seconds unless noted ms, angles in degrees.

### Camera & input

| Key | Default | Range | Rationale |
|-----|---------|-------|-----------|
| `CAMERA_DISTANCE_BEHIND` | 4.5 | 3.0–6.0 | Close enough to identify the character, far enough to see surroundings |
| `CAMERA_HEIGHT_ABOVE` | 2.5 | 1.5–4.0 | Slight overhead angle for spatial awareness |
| `CAMERA_SPRING_LERP` | 0.15 | 0.08–0.30 | Smooth follow, not rubber-banding |
| `CAMERA_MIN_DISTANCE_ON_CLIP` | 1.2 | 0.8–2.0 | When clipping, pull in no closer than this |
| `MOUSE_SENSITIVITY_DEFAULT` | 0.0022 rad/px | 0.0008–0.006 | Low default for a 7-year-old |
| `CAMERA_PITCH_MIN` | −50° | −70°–−20° | Look down limit |
| `CAMERA_PITCH_MAX` | +60° | +30°–+80° | Look up limit |
| `RECOIL_PITCH_PER_SHOT` | 0.8° | 0°–2.0° | Perceptible but not disruptive |
| `RECOIL_DECAY_MS` | 120 | 60–250 | How fast the kick settles |

### Player

| Key | Default | Range | Rationale |
|-----|---------|-------|-----------|
| `PLAYER_MAX_SPEED` | 5.0 units/s | 3.0–7.0 | With arena radius 20, center-to-edge in 4s |
| `PLAYER_ACCEL` | instant | (no ramp in MVP) | Snap start/stop keeps control predictable |
| `PLAYER_COLLIDER_RADIUS` | 0.4 | 0.3–0.6 | Forgiving collision |
| `PLAYER_COLLIDER_HEIGHT` | 1.8 | | Standard humanoid |
| `PLAYER_MAX_HEARTS` | 3 | fixed | Design constant |
| `PLAYER_INVULN_MS` | 800 | 500–1200 | Prevents multi-hit stun-locks |
| `PLAYER_KILL_HEART_RESTORE` | 1 | 0 or 1 | On-kill heal; cap at 3 |

### Weapon & aim

| Key | Default | Range | Rationale |
|-----|---------|-------|-----------|
| `WEAPON_FIRE_RATE_HZ` | 4 (250 ms cooldown) | 2–8 | Manageable cadence for a kid |
| `WEAPON_MAX_RANGE` | 80 units | 40–120 | Larger than arena, effectively unlimited |
| `DAMAGE_BODY` | 1 | 1–3 | 3 body shots kills standard robot |
| `DAMAGE_HEAD` | 3 | 2–5 | Head shot = one-shot kill |
| `ENEMY_HEAD_HITBOX_INFLATION` | 1.3× | 1.0–1.6× | Forgiving head hits |
| `AIM_ASSIST_CONE_HALF_ANGLE` | 8° | 0°–15° | Cone around reticle that attracts |
| `AIM_ASSIST_RANGE` | 25 units | 10–50 | Only at close-to-mid distance |
| `AIM_ASSIST_MAX_ADJUST` | 4° | 0°–8° | Hard cap on how far aim can be pulled |
| `AIM_ASSIST_STRENGTH` | 0.6 | 0–1 | Fraction of angular gap closed per shot |
| `AIM_ASSIST_ENABLED` | true | toggle | Dev flag to disable for self-playtest |

### Enemy

| Key | Default | Range | Rationale |
|-----|---------|-------|-----------|
| `ENEMY_HP` | 3 | 1–6 | Consistent with 3 body shots to kill |
| `ENEMY_BASE_SPEED` | 2.2 units/s | 1.5–4.0 | Slower than player by design |
| `ENEMY_COLLIDER_RADIUS` | 0.5 | 0.4–0.7 | Slightly larger than player |
| `ENEMY_ATTACK_RANGE` | 3.5 units | 2.0–5.0 | Melee-ish, not ranged in MVP |
| `ENEMY_ATTACK_INTERVAL` | 1.8 s | 1.2–3.0 | Slow enough to react |
| `ENEMY_ATTACK_TELEGRAPH_MS` | 500 | 300–900 | Visible windup before damage |
| `ENEMY_FIRST_SIGHT_REACTION_MS` | 600 | 400–1000 | No instant-damage ambushes |
| `ENEMY_MAX_CONCURRENT_ATTACKERS` | 3 | 1–6 | Queue the rest at approach distance |
| `ENEMY_SEPARATION_RADIUS` | 1.2 units | 0.8–2.0 | Keeps robots from stacking |
| `ENEMY_AVOID_RAYCAST_AHEAD` | 1.5 units | 1.0–3.0 | Obstacle look-ahead distance |
| `ENEMY_DAMAGED_FLASH_MS` | 120 | 50–300 | Quick hit-reaction tint |
| `ENEMY_DEATH_DESPAWN_MS` | 1500 | 800–3000 | Disassembly visible, then gone |

### Wave system

| Key | Default | Range | Rationale |
|-----|---------|-------|-----------|
| `WAVE_COUNT` | 10 | fixed | Design constant |
| `WAVE_REST_SECONDS` | 4 | 2–8 | Breath between waves |
| `WAVE_START_CUE_LEAD_MS` | 1000 | 500–2000 | Audio/UI lead before first spawn |

### Scoring

| Key | Default | Range | Rationale |
|-----|---------|-------|-----------|
| `SCORE_BASE_PER_KILL` | 50 | 10–100 | Anchor value tuned for child-friendly large-number feedback |
| `COMBO_WINDOW_SEC` | 3.0 | 1.5–5.0 | Chain time tolerance |
| `COMBO_MULT_CONNECT` | 2 | 1–3 | Kill #2 in window |
| `COMBO_MULT_TRIPLE` | 2 | 2–4 | Kills #3–4 |
| `COMBO_MULT_RAMPAGE` | 3 | 3–5 | Kills #5+ |

### VFX & audio

| Key | Default | Range | Rationale |
|-----|---------|-------|-----------|
| `MUZZLE_FLASH_MS` | 60 | 30–120 | Brief pop |
| `HIT_PARTICLE_COUNT` | 12 | 6–24 | Pooled |
| `HIT_PARTICLE_LIFETIME_MS` | 400 | 200–800 | |
| `DAMAGE_NUMBER_RISE_UNITS` | 1.2 | 0.6–2.0 | Float-up distance |
| `DAMAGE_NUMBER_LIFETIME_MS` | 800 | 500–1500 | Fade-out |
| `DISASSEMBLY_PIECE_COUNT` | 5 | 3–8 | Head, torso, 2 arms, leg/base |
| `DISASSEMBLY_GRAVITY` | −12.0 units/s² | −6 to −20 | Slightly heavier than Earth for weighty feel |
| `RAMPAGE_FLASH_MS` | 200 | 100–400 | Gold screen flash |
| `DAMAGE_VIGNETTE_MS` | 350 | 200–700 | Red edge pulse |

### Arena

| Key | Default | Range | Rationale |
|-----|---------|-------|-----------|
| `ARENA_RADIUS` | 20 units | 15–30 | With player speed 5 u/s gives ~4s traversal |
| `ARENA_CEILING_HEIGHT` | 8 units | 5–12 | Headroom for camera |
| `ARENA_COVER_COUNT` | 4 | 3–5 | Sparse, non-central, asymmetric |
| `ENEMY_SPAWN_POINT_COUNT` | 8 | 4–12 | Evenly spaced on perimeter |
| `ENEMY_SPAWN_RADIUS` | 18 units | | Just inside the wall |
| `PLAYER_SPAWN_POSITION` | (0, 0, 0) | fixed | Arena center |
| `PLAYER_SPAWN_FACING` | +Z | fixed | Consistent starting view |

### HUD scaling

| Key | Default | Notes |
|-----|---------|-------|
| `HUD_TARGET_WIDTH` | 1920 | Layout designed against this |
| `HUD_MIN_WIDTH` | 1280 | Minimum supported |
| `HUD_SCALE_UNIT` | `vh` | Primary scaling unit; CSS `rem` for type |

These constants form the single source of truth. Any spec scenario that says "the configured value" resolves to the entry in this table.
