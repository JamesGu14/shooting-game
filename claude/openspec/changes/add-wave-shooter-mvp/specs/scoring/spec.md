## ADDED Requirements

### Requirement: Score accumulation
The system SHALL maintain a numeric score per round, increasing on each enemy kill and displayed in the HUD.

#### Scenario: Base score per kill
- **WHEN** the player kills a robot with no active combo
- **THEN** the round score SHALL increase by the configured base value (1 by default)

#### Scenario: Score resets each round
- **WHEN** a new round begins
- **THEN** the round score SHALL be set to 0 before any gameplay input is accepted

### Requirement: Combo chain system
The system SHALL track successive kills within a 3-second rolling window and apply a multiplier to the base score per kill.

#### Scenario: First kill opens combo window
- **WHEN** the player kills a robot
- **THEN** a combo timer of 3 seconds SHALL start or reset, and the combo count SHALL increment by 1

#### Scenario: Second kill inside window is CONNECT
- **WHEN** the player kills a second robot within 3 seconds of the previous kill
- **THEN** the score SHALL increase by the base value multiplied by 2, a "CONNECT!" callout SHALL be shown, and the combo timer SHALL reset to 3 seconds

#### Scenario: Third or fourth kill inside window is TRIPLE
- **WHEN** the combo count reaches 3 or 4 with each kill still inside the 3-second window
- **THEN** the score SHALL increase by the base value multiplied by 2, a "TRIPLE!" callout SHALL be shown, and the combo timer SHALL reset

#### Scenario: Fifth or greater kill inside window is RAMPAGE
- **WHEN** the combo count reaches 5 or more with each kill still inside the 3-second window
- **THEN** the score SHALL increase by the base value multiplied by 3, a "RAMPAGE!" callout SHALL be shown, and the combo timer SHALL reset

#### Scenario: Combo resets on timeout
- **WHEN** no kill occurs within the 3-second window following the last kill
- **THEN** the combo count SHALL return to 0 and no callout SHALL appear on the next kill

### Requirement: High-score persistence
The system SHALL persist the highest score ever achieved by the player across sessions using `localStorage`.

#### Scenario: New high score written
- **WHEN** a round ends with a final score strictly greater than the stored high score
- **THEN** the new score SHALL be written to `localStorage` under the `highScore` key, and the result screen SHALL indicate a new record

#### Scenario: Non-high score not overwritten
- **WHEN** a round ends with a final score less than or equal to the stored high score
- **THEN** the stored high score SHALL NOT change

#### Scenario: First-run high score
- **WHEN** no `highScore` key exists in `localStorage`
- **THEN** the stored high score SHALL be treated as 0 for comparison purposes, and the first recorded score (if > 0) SHALL establish the initial high score

### Requirement: High score surfaced to UI
The system SHALL expose the stored high score to the main menu and the result screen.

#### Scenario: Main menu shows high score
- **WHEN** the main menu is displayed
- **THEN** the current stored high score SHALL be readable to the player

#### Scenario: Result screen shows high score
- **WHEN** the result screen is displayed at the end of a round
- **THEN** both the current round's final score and the stored historical high score SHALL be shown
