## ADDED Requirements

### Requirement: Third-person camera
The system SHALL render the player from a third-person camera positioned behind and slightly above the player character, looking toward the character's back, so the player character is continuously visible during gameplay.

#### Scenario: Camera follows character
- **WHEN** the player character moves or rotates
- **THEN** the camera SHALL smoothly follow the character, maintaining a configured offset and look direction

#### Scenario: Camera avoids wall clipping
- **WHEN** an obstacle is positioned between the camera and the character
- **THEN** the camera distance SHALL shorten so the camera does not pass through solid geometry, and the character SHALL remain visible

#### Scenario: Camera recenters after rapid input
- **WHEN** the player stops moving the mouse for a short idle period
- **THEN** the camera SHALL remain at the last look direction and MUST NOT auto-rotate

### Requirement: WASD movement
The system SHALL move the player character along the ground plane in response to W, A, S, and D keys, relative to the current camera facing.

#### Scenario: Forward movement
- **WHEN** the player holds W
- **THEN** the character SHALL move forward relative to where the camera is currently facing

#### Scenario: Diagonal movement
- **WHEN** the player holds W and D simultaneously
- **THEN** the character SHALL move in the forward-right direction relative to camera facing, without exceeding the configured maximum speed

#### Scenario: Instant stop on key release
- **WHEN** the player releases all movement keys
- **THEN** the character SHALL stop within one frame, with no skid or momentum tail

### Requirement: Mouse look
The system SHALL rotate the camera (and consequently the aiming direction) in response to mouse movement while pointer lock is active.

#### Scenario: Horizontal aim
- **WHEN** the player moves the mouse left or right
- **THEN** the camera (and crosshair) SHALL rotate around the vertical axis proportionally, scaled by a configured sensitivity value

#### Scenario: Vertical aim with clamp
- **WHEN** the player moves the mouse up or down
- **THEN** the camera SHALL pitch up or down, clamped between configured minimum and maximum pitch angles to prevent flipping

#### Scenario: Low default sensitivity
- **WHEN** the player launches the game for the first time
- **THEN** the mouse sensitivity SHALL default to a value tuned for a child's hand control, measurably lower than typical adult FPS defaults

### Requirement: Left-click to shoot
The system SHALL fire the equipped weapon on each left-mouse-button press while pointer lock is active and the game is not paused.

#### Scenario: Single shot per click
- **WHEN** the player presses and releases the left mouse button once
- **THEN** exactly one shot SHALL be fired

#### Scenario: Rate-limited fire
- **WHEN** the player holds the left mouse button down
- **THEN** shots SHALL be fired at the configured weapon fire rate and MUST NOT exceed it

#### Scenario: No fire while paused
- **WHEN** the game is paused
- **THEN** left-click SHALL NOT produce a shot

### Requirement: Pause with Escape
The system SHALL toggle a paused state when the player presses the Escape key during gameplay.

#### Scenario: Enter pause
- **WHEN** the player presses Escape during active gameplay
- **THEN** the game SHALL freeze updates to enemies, waves, timers, and physics, and SHALL display a pause overlay

#### Scenario: Resume from pause
- **WHEN** the pause overlay is visible and the player clicks "Resume" or presses Escape again
- **THEN** the game SHALL unfreeze and resume where it left off

#### Scenario: Auto-pause on pointer-lock loss
- **WHEN** pointer lock is lost for any reason (tab switch, Esc in some contexts)
- **THEN** the game SHALL automatically enter the paused state

### Requirement: Disabled controls
The system MUST NOT expose controls for jumping, crouching, sprinting, reloading, or weapon switching in the MVP.

#### Scenario: Space key does nothing
- **WHEN** the player presses Space during gameplay
- **THEN** the character SHALL NOT jump and no action SHALL occur

#### Scenario: Mouse wheel does nothing
- **WHEN** the player scrolls the mouse wheel during gameplay
- **THEN** no weapon switch, zoom, or other action SHALL occur
