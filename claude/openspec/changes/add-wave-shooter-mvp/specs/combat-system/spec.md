## ADDED Requirements

### Requirement: Raycast hit detection
The system SHALL resolve each shot by casting a ray from the weapon muzzle in the current aim direction and identifying the first hit surface among enemies and the environment.

#### Scenario: Enemy hit
- **WHEN** a shot's ray intersects an enemy hitbox before any environment geometry
- **THEN** the shot SHALL register as a hit on that enemy with the intersection position and surface normal

#### Scenario: Environment hit
- **WHEN** a shot's ray intersects environment geometry before any enemy
- **THEN** the shot SHALL register as an environment hit, producing an environment impact effect and no damage

#### Scenario: No hit
- **WHEN** a shot's ray reaches its maximum configured range without intersecting any object
- **THEN** the shot SHALL register as a miss

### Requirement: Aim assist via head magnetism
The system SHALL bias the effective aim direction toward the nearest enemy head when that head is within a configured cone from the current aim direction and within a configured range.

#### Scenario: Magnetism engages on near miss
- **WHEN** the player fires while their aim direction is within the aim-assist cone of an enemy head at close range
- **THEN** the effective raycast direction SHALL be rotated toward the head by a bounded fraction of the angular gap, so the hit registers on the head even when the raw aim would have missed narrowly

#### Scenario: Magnetism caps out
- **WHEN** the aim-assist adjustment would exceed the configured maximum magnetism angle
- **THEN** the adjustment SHALL be clamped to the maximum, and if the player's aim is too far off the shot SHALL still miss

#### Scenario: Magnetism does not engage outside cone
- **WHEN** the player's aim direction is outside the aim-assist cone for every enemy
- **THEN** the raycast SHALL use the raw aim direction with no adjustment

#### Scenario: Dev toggle off
- **WHEN** a developer flag disables aim assist
- **THEN** no magnetism adjustment SHALL be applied to any shot

### Requirement: Damage application and hit zones
The system SHALL apply damage to enemies based on the hit location, with distinct values for head and body hits.

#### Scenario: Head hit
- **WHEN** a shot registers a hit on an enemy's head hitbox
- **THEN** the enemy SHALL take the configured head-shot damage value

#### Scenario: Body hit
- **WHEN** a shot registers a hit on an enemy's body hitbox
- **THEN** the enemy SHALL take the configured body-shot damage value, which is strictly less than head-shot damage

#### Scenario: Enemy death threshold
- **WHEN** accumulated damage on an enemy reaches or exceeds its configured maximum health
- **THEN** the enemy SHALL transition to its death state and MUST stop applying further damage to the world

### Requirement: Player damage and health
The system SHALL track the player's health in discrete hearts (0–3) and apply damage from enemy attacks.

#### Scenario: Damage reduces hearts
- **WHEN** an enemy attack successfully hits the player
- **THEN** the player SHALL lose exactly one heart and SHALL enter a brief invulnerability window during which further hits are ignored

#### Scenario: Kill restores a heart
- **WHEN** the player kills an enemy
- **THEN** the player's hearts SHALL increase by 1, capped at 3

#### Scenario: Zero hearts ends the round
- **WHEN** the player's hearts reach 0
- **THEN** the round SHALL transition to the defeat resolution path and the result screen SHALL be shown

### Requirement: Hit confirmation feedback
The system SHALL surface every confirmed hit on an enemy through synchronous audio and visual feedback.

#### Scenario: Hit marker on confirmed hit
- **WHEN** a shot registers as an enemy hit
- **THEN** the system SHALL play a distinct "hit" sound, display a momentary crosshair hit-marker visual, and spawn a hit-particle effect at the impact position within the same frame

#### Scenario: Miss feedback absent
- **WHEN** a shot registers as a miss or environment-only hit
- **THEN** no enemy-hit marker SHALL be shown and no enemy-hit sound SHALL be played
