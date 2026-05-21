## ADDED Requirements

### Requirement: Fixed 10-wave round structure
The system SHALL structure each round as exactly 10 sequential waves, numbered 1 through 10, with wave configurations loaded from a data-driven wave list.

#### Scenario: Round starts at wave 1
- **WHEN** the player begins a new round
- **THEN** the active wave SHALL be set to 1 and the wave configuration for wave 1 SHALL be loaded and executed

#### Scenario: Wave progression
- **WHEN** all enemies in the currently active wave have been defeated and the wave is considered cleared
- **THEN** the system SHALL advance to the next wave after a configured rest interval, unless the current wave is wave 10

#### Scenario: Wave 10 victory
- **WHEN** all enemies in wave 10 have been defeated
- **THEN** the round SHALL end in a victory state and the result screen SHALL be shown

### Requirement: Data-driven wave configuration
The system SHALL load each wave's parameters from a configuration object containing, at minimum, enemy count, enemy type, spawn interval, eligible spawn points, and speed multiplier.

#### Scenario: Load wave configuration
- **WHEN** a wave begins
- **THEN** the wave configuration object for that wave number SHALL be read, and all spawn logic, enemy counts, and pacing SHALL be driven by that object

#### Scenario: Invalid wave configuration
- **WHEN** a wave configuration is missing required fields at round start
- **THEN** the system SHALL fail fast with a developer-facing error and MUST NOT begin the round

### Requirement: Enemy spawning
The system SHALL spawn enemies progressively over a wave's duration at configured spawn points.

#### Scenario: Progressive spawning
- **WHEN** a wave is active
- **THEN** enemies SHALL be spawned one at a time at the configured spawn interval until the wave's total enemy count has been spawned

#### Scenario: Spawn point rotation
- **WHEN** multiple spawn points are configured for a wave
- **THEN** each spawn SHALL cycle through the available spawn points to avoid clustering all enemies at one location

#### Scenario: No spawning during rest
- **WHEN** the system is in the rest interval between waves
- **THEN** no enemies SHALL spawn

### Requirement: Difficulty ramp
The system SHALL produce a monotonically non-decreasing difficulty curve across waves 1–10, combining enemy count, speed, and spacing.

#### Scenario: Wave count ramp
- **WHEN** comparing wave 1 and wave 10
- **THEN** wave 10 SHALL have strictly more enemies than wave 1

#### Scenario: Wave speed ramp
- **WHEN** comparing the speed multiplier of wave 10 to wave 1
- **THEN** wave 10's multiplier SHALL be greater than or equal to wave 1's multiplier, with at least one increase somewhere in the progression

### Requirement: Rest interval between waves
The system SHALL insert a rest interval of configured duration between waves, during which no enemies act or spawn.

#### Scenario: Rest after wave clear
- **WHEN** a wave is cleared and is not the final wave
- **THEN** the system SHALL display the upcoming wave number and play a wave-start audio cue, then begin the next wave after the rest interval

#### Scenario: Rest interval is visually indicated
- **WHEN** a rest interval is in progress
- **THEN** the HUD SHALL indicate that the next wave is imminent, with a countdown or equivalent cue

### Requirement: Round resolution
The system SHALL resolve a round into either victory or defeat, exclusively on the first triggering condition, and SHALL report the outcome to scoring and UI consumers.

#### Scenario: Victory resolution
- **WHEN** wave 10 is cleared before the player's hearts reach zero
- **THEN** the round SHALL resolve as "victory"

#### Scenario: Defeat resolution
- **WHEN** the player's hearts reach zero at any wave
- **THEN** the round SHALL resolve as "defeat", regardless of the current wave number

#### Scenario: Single resolution per round
- **WHEN** a round has already resolved as victory or defeat
- **THEN** subsequent events in the same round SHALL NOT trigger another resolution

### Requirement: Default wave configurations
The system SHALL ship with a default configuration for waves 1 through 10 matching the values in the table below. Spawn points are named `N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW` (8 perimeter points defined by `map-arena`).

| Wave | enemyCount | enemyType | spawnInterval (s) | speedMultiplier | spawnPoints |
|------|------------|-----------|-------------------|-----------------|-------------|
| 1 | 3 | `standard` | 2.5 | 1.00 | `N`, `S` |
| 2 | 4 | `standard` | 2.2 | 1.00 | `N`, `S` |
| 3 | 5 | `standard` | 2.0 | 1.05 | `N`, `S`, `E` |
| 4 | 6 | `standard` | 1.8 | 1.10 | `N`, `S`, `E`, `W` |
| 5 | 7 | `standard` | 1.6 | 1.15 | `N`, `S`, `E`, `W` |
| 6 | 8 | `standard` | 1.5 | 1.20 | `N`, `S`, `E`, `W` |
| 7 | 9 | `standard` | 1.3 | 1.25 | `N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW` |
| 8 | 10 | `standard` | 1.2 | 1.30 | `N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW` |
| 9 | 12 | `standard` | 1.0 | 1.40 | `N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW` |
| 10 | 15 | `standard` | 0.9 | 1.50 | `N`, `NE`, `E`, `SE`, `S`, `SW`, `W`, `NW` |

Total enemies in a full round: 79. Target round duration with competent play: 2–3 minutes.

#### Scenario: Defaults match table
- **WHEN** the default wave configuration is loaded with no overrides
- **THEN** the loaded configuration SHALL exactly match the table above in `enemyCount`, `spawnInterval`, `speedMultiplier`, and the set of `spawnPoints` for every wave from 1 through 10

#### Scenario: Monotonic difficulty verified by defaults
- **WHEN** the default configuration is loaded
- **THEN** `enemyCount` SHALL be non-decreasing from wave 1 to wave 10, `speedMultiplier` SHALL be non-decreasing, and `spawnInterval` SHALL be non-increasing

#### Scenario: Override mechanism
- **WHEN** a developer supplies a replacement wave list via a known override hook (e.g., URL parameter, config import)
- **THEN** the replacement list SHALL be used in place of the defaults for the current session
