## ADDED Requirements

### Requirement: Main menu surface
The system SHALL present a main menu on initial launch and after every round resolution, offering a single primary action to start a new round.

#### Scenario: Main menu on first launch
- **WHEN** the game is loaded for the first time and a player name has been entered
- **THEN** the main menu SHALL be displayed with a start action and the current high score

#### Scenario: Start action
- **WHEN** the player activates the start action on the main menu
- **THEN** a new round SHALL begin, starting at wave 1 with full hearts and score 0

#### Scenario: High score visible
- **WHEN** the main menu is shown
- **THEN** the stored high score SHALL be visible on the menu

### Requirement: First-launch player name entry
The system SHALL prompt for a player name on the first launch and persist it to `localStorage`.

#### Scenario: Name required on first launch
- **WHEN** the game is loaded for the first time with no saved name
- **THEN** a name-entry modal SHALL be shown before the main menu can be used

#### Scenario: Name persistence
- **WHEN** the player submits a non-empty name in the name-entry modal
- **THEN** the name SHALL be stored in `localStorage` under the `playerName` key and the modal SHALL close

#### Scenario: Name edit from settings
- **WHEN** the player navigates to the settings entry from the main menu
- **THEN** they SHALL be able to change the stored name, and the new name SHALL be persisted on confirmation

#### Scenario: Empty name rejected
- **WHEN** the player submits an empty or whitespace-only name
- **THEN** the submission SHALL be rejected and the modal SHALL remain open

### Requirement: Round result screen
The system SHALL display a result screen at the end of every round containing the round score, historical high score, and a replay action.

#### Scenario: Result on victory
- **WHEN** the round resolves as victory
- **THEN** the result screen SHALL display the player's name, round score, a victory indication (e.g., "Cleared all 10 waves!"), and the historical high score

#### Scenario: Result on defeat
- **WHEN** the round resolves as defeat
- **THEN** the result screen SHALL display the player's name, round score, a neutral-to-positive framing (e.g., "{name} 得 {score} 分!"), and the historical high score, with MUST NOT contain "GAME OVER" or equivalent failure phrasing

#### Scenario: New high-score indicator
- **WHEN** the round's final score is a new high score
- **THEN** the result screen SHALL display a "New Record!" style indicator prominently

#### Scenario: Play-again action
- **WHEN** the player activates the "Play Again" action on the result screen
- **THEN** a new round SHALL begin from wave 1 without returning to the main menu

#### Scenario: Return-to-menu action
- **WHEN** the player activates the secondary action to return to the main menu
- **THEN** the main menu SHALL be displayed
