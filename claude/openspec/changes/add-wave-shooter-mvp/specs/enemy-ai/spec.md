## ADDED Requirements

### Requirement: Ground robot behavior
The system SHALL implement a ground-walking robot enemy type with a simple state machine covering spawn, approach, attack, damaged, and death states.

#### Scenario: Spawn state
- **WHEN** the wave system spawns a robot at a spawn point
- **THEN** the robot SHALL appear at that position with full health, enter the "approach" state, and become visible and audible to the player

#### Scenario: Approach movement
- **WHEN** a robot is in the approach state and the player is outside the robot's attack range
- **THEN** the robot SHALL move along the ground plane toward the player's current position at the configured speed for its wave

#### Scenario: Attack engagement
- **WHEN** a robot is in the approach state and the player comes within the robot's configured attack range with line of sight
- **THEN** the robot SHALL transition to the attack state

#### Scenario: Damaged reaction
- **WHEN** a robot takes damage that does not kill it
- **THEN** the robot SHALL play a damaged reaction (visual flash and/or brief stagger) and SHALL remain in its current behavior state

### Requirement: Robot attack
The system SHALL have robots attack the player at configured intervals while in attack state, applying damage via the combat system.

#### Scenario: Periodic attack
- **WHEN** a robot is in the attack state with the player in range and in line of sight
- **THEN** the robot SHALL attack the player at the configured attack interval, each attack dealing one heart of damage on successful hit

#### Scenario: Attack telegraph
- **WHEN** a robot is about to attack
- **THEN** a telegraph SHALL play (visual cue such as weapon glow and/or audio windup) starting at a configured lead time before the damage is applied, giving the player a chance to react

#### Scenario: Loss of line of sight
- **WHEN** the player moves behind cover and breaks line of sight during attack state
- **THEN** the robot SHALL transition back to the approach state

### Requirement: Navigation and avoidance
The system SHALL move robots around static obstacles in the arena without passing through walls or cover props.

#### Scenario: Wall avoidance
- **WHEN** a robot's straight-line path to the player is blocked by a wall
- **THEN** the robot SHALL steer around the wall rather than walking into it

#### Scenario: No overlap with other robots
- **WHEN** two robots are attempting to occupy the same position
- **THEN** their positions SHALL be separated so that they do not visually stack

### Requirement: Death and disassembly
The system SHALL remove a defeated robot from active gameplay and trigger its disassembly death sequence.

#### Scenario: Death transition
- **WHEN** a robot's health reaches zero
- **THEN** the robot SHALL immediately transition to the death state, stop all AI updates, stop dealing damage, and trigger the disassembly effect in the visual-effects module

#### Scenario: Despawn after disassembly
- **WHEN** a robot has been in the death state for longer than the configured despawn delay
- **THEN** the robot's scene object SHALL be removed from the scene and its memory freed or returned to a pool

### Requirement: Kid-friendly AI caps
The system SHALL constrain robot behavior to remain fair and legible for a 7-year-old player.

#### Scenario: Reaction lag
- **WHEN** the player first enters a robot's sight range
- **THEN** the robot SHALL require at least a configured minimum reaction delay before attacking for the first time, preventing instant-damage ambushes

#### Scenario: Maximum concurrent attackers
- **WHEN** more robots are within attack range than the configured cap
- **THEN** only the capped number SHALL attack in a given interval, and excess robots SHALL wait at approach distance

### Requirement: Navigation algorithm
The system SHALL drive enemy movement with a simple steering algorithm composed of "seek toward player" + "separation from nearby enemies" + "obstacle avoidance by look-ahead raycast." The system MUST NOT use A*, NavMesh, or any graph-based pathfinding in MVP.

#### Scenario: Seek steering
- **WHEN** a robot is in the approach state
- **THEN** its desired velocity SHALL be computed as the normalized vector from its position to the player's position, scaled by its current speed (`ENEMY_BASE_SPEED × wave.speedMultiplier`)

#### Scenario: Separation between robots
- **WHEN** two or more robots are within `ENEMY_SEPARATION_RADIUS` of each other
- **THEN** each SHALL apply a lateral push force away from the others such that they do not visually overlap, with the push magnitude falling off with distance up to the separation radius

#### Scenario: Obstacle avoidance by look-ahead raycast
- **WHEN** a robot's desired velocity is non-zero
- **THEN** the system SHALL cast a ray of length `ENEMY_AVOID_RAYCAST_AHEAD` from the robot's collider center in the direction of desired velocity, and if the ray hits a wall or cover prop, the desired velocity SHALL be rotated (toward the side with more clearance) so the robot steers around the obstacle rather than colliding with it

#### Scenario: Collision push-back as last resort
- **WHEN** a robot's next-frame position would overlap a solid obstacle despite steering
- **THEN** the position SHALL be corrected along the surface normal so the robot ends the frame tangent to the obstacle, with the remaining steering effort preserved for the next frame

#### Scenario: Collider shape
- **WHEN** the system performs any enemy collision test
- **THEN** the collider SHALL be treated as an upright cylinder of radius `ENEMY_COLLIDER_RADIUS` and height equal to the robot's visual height

### Requirement: Visual movement without skeletal animation
The system SHALL simulate enemy movement using static Kenney meshes without skeletal animation, since the shipped Kenney Robot Pack models are not rigged.

#### Scenario: Locomotion feel
- **WHEN** a robot is moving (non-zero velocity)
- **THEN** its root mesh SHALL be translated along the ground plane per the navigation algorithm, yawed to face its velocity direction, and offset on the Y axis by a low-amplitude sine bob (`sin(time × bobFrequency)` × small amplitude) scaled by current speed, to imply walking without a skeletal rig

#### Scenario: Attack telegraph visual
- **WHEN** a robot enters the attack telegraph window
- **THEN** its material SHALL display an emissive tint (e.g., red) growing over the telegraph window, and the mesh SHALL play a short forward lunge translation as the cue, rather than a swung-arm animation

#### Scenario: Idle visual
- **WHEN** a robot is stationary (e.g., capped out of attack slots)
- **THEN** it SHALL remain visually quiet (no bobbing, subtle breathing is optional) and continue to face the player
