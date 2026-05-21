## ADDED Requirements

### Requirement: Hearts display
The system SHALL display the player's current health as a row of 3 heart icons, with empty hearts representing damage taken.

#### Scenario: Full health display
- **WHEN** the player has 3 hearts
- **THEN** 3 filled heart icons SHALL be visible in the HUD

#### Scenario: Partial health display
- **WHEN** the player has fewer than 3 hearts
- **THEN** the HUD SHALL display the remaining filled hearts on the left, with empty or missing hearts on the right, totaling 3 slots

#### Scenario: Heart lost animation
- **WHEN** the player loses a heart from damage
- **THEN** the corresponding heart icon SHALL animate (shake, flash, or empty transition) to draw attention to the change

### Requirement: Score display
The system SHALL display the current round score in the HUD in a large, readable font.

#### Scenario: Score increments on kill
- **WHEN** the round score changes due to a kill
- **THEN** the HUD score SHALL update to the new value within the same frame, and a brief score-change animation (such as a small bounce or color flash) SHALL play

#### Scenario: Score visible at all times during gameplay
- **WHEN** gameplay is active and not paused
- **THEN** the score element SHALL remain visible

### Requirement: Wave indicator
The system SHALL display the current wave number and progress within the wave.

#### Scenario: Wave number visible
- **WHEN** a wave is active
- **THEN** the HUD SHALL show the current wave number (e.g., "Wave 3") and the count of enemies remaining in that wave

#### Scenario: Rest interval indicator
- **WHEN** the system is in the rest interval between waves
- **THEN** the HUD SHALL indicate that the next wave is about to begin, including the upcoming wave number

### Requirement: Minimap
The system SHALL render a small top-down radar view showing the player's position and the positions of all active enemies.

#### Scenario: Player marker
- **WHEN** the minimap is visible
- **THEN** a distinct player marker SHALL be drawn, indicating the player's position and facing direction

#### Scenario: Enemy markers
- **WHEN** enemies exist in the arena
- **THEN** each enemy SHALL be represented by a marker on the minimap at its scaled position, updated every frame

#### Scenario: Minimap bounds match arena
- **WHEN** the minimap is rendered
- **THEN** its extents SHALL correspond to the full playable arena, with the player always visible within the minimap

### Requirement: Player name display
The system SHALL display the player's saved name in the HUD.

#### Scenario: Name visible during gameplay
- **WHEN** gameplay is active
- **THEN** the player's name SHALL be visible in an unobtrusive location (e.g., near the hearts)

#### Scenario: Fallback when no name
- **WHEN** no player name has been saved
- **THEN** the HUD SHALL either show a default placeholder or the HUD name element SHALL be hidden until a name is entered

### Requirement: Combo callout overlay
The system SHALL display a transient combo callout ("CONNECT!", "TRIPLE!", "RAMPAGE!") when a combo threshold is reached.

#### Scenario: CONNECT callout
- **WHEN** the combo system reports a CONNECT event
- **THEN** the text "CONNECT!" SHALL appear for a short configured duration and then fade

#### Scenario: TRIPLE callout
- **WHEN** the combo system reports a TRIPLE event
- **THEN** the text "TRIPLE!" SHALL appear with a higher visual weight than CONNECT and then fade

#### Scenario: RAMPAGE callout
- **WHEN** the combo system reports a RAMPAGE event
- **THEN** the text "RAMPAGE!" SHALL appear with the highest visual weight and trigger a screen flash effect, then fade

### Requirement: Forbidden text guard
The system MUST NOT render the string "GAME OVER" (or equivalent loss framing) anywhere in the HUD, pause, or result screens.

#### Scenario: Loss path copy
- **WHEN** the round resolves to defeat
- **THEN** the displayed copy SHALL frame the event as a score achievement with an invitation to try again, and MUST NOT contain "GAME OVER" or equivalent failure phrasing

### Requirement: HUD layout
The system SHALL lay out HUD elements using the following anchor-based layout, expressed in relative units so it scales from 1280×720 to at least 2560×1440 without clipping or overlap.

| Element | Anchor | Approx. size (at 1920×1080) | Notes |
|---------|--------|-----------------------------|-------|
| Hearts row | top-left | icon ≈ 48px, 8px spacing | Filled hearts left, empty right |
| Player name | top-left, below hearts | ≈ 20px | Hidden if no name stored |
| Score | top-center | ≈ 72px bold | Score digits dominate the top edge |
| Wave indicator | top-right | ≈ 32px | Format: "Wave N — K left" |
| Rest countdown | screen center-upper (1/4 from top) | ≈ 48px | Only visible during rest interval |
| Minimap | bottom-right | ≈ 160×160px circular | Player marker + enemy markers |
| Combo callout | screen center-upper (1/3 from top) | ≈ 96px bold | Transient; fade-out; tier-escalating weight |
| Reticle | screen center | ≈ 24×24px | Hit-confirm tint on enemy hit |
| Damage vignette | full screen overlay | edge-weighted | Red pulse on damage |
| Damage direction indicator | screen-edge arc pointing toward damage source | ≈ 48px arc | Brief, synchronized with vignette |
| Pause overlay | screen-centered modal | auto | Resume / Quit to Menu actions |

#### Scenario: Hearts positioned top-left
- **WHEN** the HUD is rendered at any supported resolution
- **THEN** the hearts row SHALL be anchored to the top-left with a margin of ≈ `2vh` / `2vw` from the edges

#### Scenario: Score positioned top-center
- **WHEN** the HUD is rendered at any supported resolution
- **THEN** the score SHALL be horizontally centered along the top edge, above all other HUD elements in visual weight

#### Scenario: Minimap positioned bottom-right
- **WHEN** the HUD is rendered at any supported resolution
- **THEN** the minimap SHALL be anchored to the bottom-right with a margin of ≈ `2vh` / `2vw` from the edges, and SHALL render as a circular radar with the player's facing at the top

#### Scenario: Responsive scaling
- **WHEN** the viewport resizes from `HUD_MIN_WIDTH` (1280) up through the design target and beyond
- **THEN** every HUD element SHALL remain fully visible, non-overlapping, and legible, scaling via `vh`/`vw`/`rem` units rather than absolute pixels

#### Scenario: No HUD clip on pointer lock overlay
- **WHEN** pointer lock is active
- **THEN** no HUD element SHALL obstruct the center reticle or the immediate area around it where enemies must be aimed at
