## ADDED Requirements

### Requirement: Audio registry
The system SHALL maintain a named registry of all game audio clips and expose a play function that accepts a clip name.

#### Scenario: Play by name
- **WHEN** a game module requests playback by clip name
- **THEN** the audio subsystem SHALL play the registered clip if it exists, and SHALL log a developer warning without crashing if the name is not registered

#### Scenario: Registry completeness
- **WHEN** the game is initialized
- **THEN** every required clip (shoot, hit, enemy-death, player-damage, ui-click, ui-confirm, combo-connect, combo-triple, combo-rampage, wave-start, victory, defeat, pause-in, pause-out) SHALL be present in the registry

### Requirement: Preload and unlock
The system SHALL preload all game audio clips and respect browser autoplay policies by deferring audio playback until after the first user gesture.

#### Scenario: Preload during main menu
- **WHEN** the main menu is displayed for the first time
- **THEN** all registered audio clips SHALL begin loading in the background

#### Scenario: First-gesture unlock
- **WHEN** the player performs their first click or key press
- **THEN** the audio subsystem SHALL be unlocked such that subsequent `play` calls produce audible sound

#### Scenario: No audio before gesture
- **WHEN** the audio subsystem has not yet been unlocked
- **THEN** `play` calls SHALL be a no-op that does not throw

### Requirement: Shooting and combat audio
The system SHALL play combat-related audio synchronously with gameplay events.

#### Scenario: Shoot on fire
- **WHEN** the combat system fires a shot
- **THEN** the "shoot" clip SHALL play within the same frame

#### Scenario: Hit on confirmed hit
- **WHEN** a shot registers as an enemy hit
- **THEN** the "hit" clip SHALL play within the same frame

#### Scenario: Enemy death sound
- **WHEN** an enemy transitions to the death state
- **THEN** the "enemy-death" clip SHALL play

#### Scenario: Player damage sound
- **WHEN** the player loses a heart
- **THEN** the "player-damage" clip SHALL play

### Requirement: UI audio
The system SHALL play short UI cues on menu interactions.

#### Scenario: UI click
- **WHEN** the player activates any menu button
- **THEN** the "ui-click" clip SHALL play

#### Scenario: UI confirm
- **WHEN** the player submits a name or starts a round
- **THEN** the "ui-confirm" clip SHALL play

### Requirement: Round and wave audio
The system SHALL play distinct audio cues for wave transitions and round resolution.

#### Scenario: Wave start cue
- **WHEN** a wave begins (including wave 1)
- **THEN** the "wave-start" clip SHALL play

#### Scenario: Victory cue
- **WHEN** the round resolves as victory
- **THEN** the "victory" clip SHALL play

#### Scenario: Defeat cue
- **WHEN** the round resolves as defeat
- **THEN** the "defeat" clip SHALL play with an intentionally positive or neutral tone (no somber or dirge-like composition), reinforcing the "try again" framing

### Requirement: Pause audio behavior
The system SHALL attenuate or pause audio appropriately when gameplay is paused.

#### Scenario: Enter pause
- **WHEN** the game transitions into the paused state
- **THEN** the "pause-in" clip SHALL play once and ambient gameplay sounds SHALL be muted or attenuated

#### Scenario: Resume from pause
- **WHEN** the game transitions out of the paused state
- **THEN** the "pause-out" clip SHALL play once and ambient gameplay audio SHALL resume at its prior level
