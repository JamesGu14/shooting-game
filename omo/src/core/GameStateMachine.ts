import type { GameState } from './types'

export class GameStateMachine {
  state: GameState = 'menu'

  startRequested() {
    this.state = 'awaiting_pointer_lock'
  }

  resumeRequested() {
    this.state = 'awaiting_pointer_lock'
  }

  pointerLockAcquired() {
    if (this.state === 'awaiting_pointer_lock') {
      this.state = 'playing'
    }
  }

  pointerLockLost(_reason: 'escape' | 'blur' | 'tab') {
    if (this.state === 'playing') this.state = 'paused'
  }

  levelCompleted(hasNextLevel: boolean) {
    this.state = hasNextLevel ? 'level_complete' : 'ending'
  }

  playerDied() {
    this.state = 'game_over'
  }

  returnToMenu() {
    this.state = 'menu'
  }
}
