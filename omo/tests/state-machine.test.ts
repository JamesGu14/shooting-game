import { describe, expect, it } from 'vitest'
import { GameStateMachine } from '../src/core/GameStateMachine'

describe('GameStateMachine', () => {
  it('pauses on pointer-lock loss and resumes only after explicit continue', () => {
    const machine = new GameStateMachine()

    machine.startRequested()
    machine.pointerLockAcquired()
    expect(machine.state).toBe('playing')

    machine.pointerLockLost('escape')
    expect(machine.state).toBe('paused')

    machine.resumeRequested()
    expect(machine.state).toBe('awaiting_pointer_lock')

    machine.pointerLockAcquired()
    expect(machine.state).toBe('playing')
  })

  it('enters level-complete or ending when a stage is cleared', () => {
    const machine = new GameStateMachine()

    machine.levelCompleted(true)
    expect(machine.state).toBe('level_complete')

    machine.levelCompleted(false)
    expect(machine.state).toBe('ending')
  })

  it('enters game-over after player death', () => {
    const machine = new GameStateMachine()

    machine.playerDied()

    expect(machine.state).toBe('game_over')
  })
})
