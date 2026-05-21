import { describe, expect, it } from 'vitest'
import { LevelManager } from '../src/levels/LevelManager'

describe('LevelManager', () => {
  it('resets the current level from the beginning after player death', () => {
    const manager = new LevelManager()
    manager.load(3)
    manager.consumeEnemy()
    manager.resetCurrentLevel()

    expect(manager.current.levelNumber).toBe(3)
    expect(manager.remainingEnemies).toBe(5)
  })
})
