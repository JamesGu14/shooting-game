## ADDED Requirements

### Requirement: Space-station arena geometry
The system SHALL provide a single playable arena shaped as a small circular (or near-circular) room, sized so the player can traverse end-to-end in a few seconds.

#### Scenario: Arena bounded by walls
- **WHEN** the player reaches the arena boundary
- **THEN** the player's movement SHALL be blocked by collidable walls and the player SHALL NOT be able to leave the arena

#### Scenario: Ground is flat and walkable
- **WHEN** the player walks anywhere inside the arena
- **THEN** the player SHALL remain on a single flat walkable surface with no gaps, ledges, or holes

#### Scenario: Arena scale allows traversal
- **WHEN** the player moves at standard walking speed
- **THEN** the player SHALL be able to cross the arena center-to-edge in approximately 3–5 seconds, keeping the play space intimate

### Requirement: Glass walls with starfield skybox
The system SHALL render the arena's boundary walls as glass or transparent panels, with a starfield skybox visible beyond.

#### Scenario: Starfield visible outside
- **WHEN** the player looks toward any boundary wall
- **THEN** a starfield background SHALL be visible beyond the glass, reinforcing the space-station theme

#### Scenario: Glass blocks movement but not sight
- **WHEN** the player approaches a glass wall
- **THEN** the wall SHALL block player and enemy movement while remaining visually transparent enough to see the starfield

### Requirement: Cover props
The system SHALL place a small number of cover props inside the arena to enable tactical movement without blocking visibility.

#### Scenario: Cover scattered, not central
- **WHEN** the arena is loaded
- **THEN** between 3 and 5 cover props SHALL be placed at configured positions that are not at the exact player spawn point

#### Scenario: Cover is solid
- **WHEN** the player or an enemy contacts a cover prop
- **THEN** movement SHALL be blocked and neither bullets nor AI paths SHALL pass through the prop

### Requirement: Player spawn point
The system SHALL spawn the player at a defined, deterministic position at the start of every round.

#### Scenario: Center spawn
- **WHEN** a new round begins
- **THEN** the player SHALL be placed at the configured player-spawn position (the arena center or a clearly designated starting mark) facing a configured default direction

### Requirement: Enemy spawn points
The system SHALL expose named enemy spawn points distributed around the arena perimeter that the wave system can reference.

#### Scenario: Spawn points are defined
- **WHEN** the arena is loaded
- **THEN** at least 4 enemy spawn points SHALL be defined at or near the perimeter, spaced roughly evenly so enemies can originate from multiple directions

#### Scenario: Spawn points are labeled
- **WHEN** the wave configuration references a spawn point by identifier
- **THEN** the arena SHALL resolve that identifier to a world-space position and orientation

### Requirement: Arena dimensions
The system SHALL use fixed arena dimensions that match the player movement constants so that traversal time, cover placement, and spawn distances are consistent across sessions.

#### Scenario: Radius and ceiling
- **WHEN** the arena is constructed
- **THEN** its playable radius SHALL be `ARENA_RADIUS` (20 units by default) and its ceiling height SHALL be `ARENA_CEILING_HEIGHT` (8 units by default)

#### Scenario: Center-to-edge traversal time
- **WHEN** the player moves at `PLAYER_MAX_SPEED` from the center to any point on the boundary
- **THEN** the traversal SHALL take approximately `ARENA_RADIUS / PLAYER_MAX_SPEED` seconds (≈4s at default values), preserving the "small intimate arena" feel

#### Scenario: Enemy spawn perimeter
- **WHEN** enemy spawn points are resolved
- **THEN** there SHALL be `ENEMY_SPAWN_POINT_COUNT` named points (8 by default) evenly distributed at compass bearings `N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW` on a circle of radius `ENEMY_SPAWN_RADIUS` (18 units by default, just inside the wall)

#### Scenario: Cover placement
- **WHEN** cover props are placed
- **THEN** there SHALL be `ARENA_COVER_COUNT` (4 by default) props positioned non-symmetrically at fixed offsets from the center, none coinciding with the player spawn or any enemy spawn point

#### Scenario: Player spawn
- **WHEN** a new round begins
- **THEN** the player SHALL be placed at `PLAYER_SPAWN_POSITION` (arena center by default), facing `PLAYER_SPAWN_FACING` (+Z by default)
