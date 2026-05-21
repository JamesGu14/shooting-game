## ADDED Requirements

### Requirement: Muzzle flash
The system SHALL render a brief muzzle flash at the weapon's muzzle position on every shot.

#### Scenario: Flash on shot
- **WHEN** the combat system fires a shot
- **THEN** a muzzle-flash visual SHALL appear at the muzzle position for a short configured duration and then disappear

#### Scenario: Flash orientation
- **WHEN** a muzzle flash is rendered
- **THEN** it SHALL orient along the weapon's forward direction so it looks correct from the player's camera

### Requirement: Hit particles
The system SHALL spawn a particle burst at the impact position of every confirmed enemy hit.

#### Scenario: Particles at impact
- **WHEN** a shot registers as an enemy hit
- **THEN** a particle burst SHALL spawn at the hit position, oriented along the surface normal of the hit

#### Scenario: Particles pooled
- **WHEN** many hit particles are requested in a short time
- **THEN** the system SHALL reuse pre-allocated particle objects from a pool rather than allocating new ones per hit

### Requirement: Damage number popup
The system SHALL display a floating damage number at the hit position for each confirmed enemy hit.

#### Scenario: Number appears
- **WHEN** a shot registers as an enemy hit
- **THEN** a number equal to the damage dealt SHALL appear at the hit position and animate upward while fading out

#### Scenario: Head shot distinction
- **WHEN** a hit is a head shot
- **THEN** the damage number SHALL use a visually distinct style (e.g., larger or a different color) from body hits

### Requirement: Robot disassembly death effect
The system SHALL break a defeated robot into its constituent parts and simulate each part under gravity and impulse.

#### Scenario: Break-apart on death
- **WHEN** a robot enters the death state
- **THEN** its visible mesh SHALL be replaced with multiple piece meshes (e.g., head, torso, limbs) each given an outward impulse from the hit direction

#### Scenario: Physics simulation
- **WHEN** disassembled pieces are active
- **THEN** each piece SHALL fall under gravity, rotate, and settle or fade out after a configured duration

#### Scenario: No blood or gore
- **WHEN** any enemy death effect is rendered
- **THEN** the effect MUST NOT include blood, gore, or violent human-casualty imagery, consistent with the robot-only theme

### Requirement: Camera recoil
The system SHALL apply a small camera impulse on each shot to reinforce the weapon's feedback without disorienting the player.

#### Scenario: Small kick on shot
- **WHEN** the combat system fires a shot
- **THEN** the camera SHALL pitch upward by a small configured angle and smoothly return to its original pitch over a short duration

#### Scenario: Kick is bounded for child player
- **WHEN** recoil is applied
- **THEN** the peak displacement SHALL remain below a configured ceiling so the player's aim is not meaningfully disrupted

### Requirement: Combo screen flash
The system SHALL flash the screen briefly on a RAMPAGE combo event.

#### Scenario: RAMPAGE flash
- **WHEN** the combo system reports a RAMPAGE event
- **THEN** a full-screen semi-transparent flash (e.g., gold or white) SHALL appear for a short duration and fade out

### Requirement: Player damage feedback
The system SHALL produce a visible feedback effect when the player takes damage.

#### Scenario: Damage vignette
- **WHEN** the player loses a heart
- **THEN** a red edge vignette SHALL briefly appear and fade, signaling damage was taken

#### Scenario: Damage direction indicator
- **WHEN** the player loses a heart
- **THEN** a directional indicator SHALL briefly point toward the source of the damage to help the player orient
