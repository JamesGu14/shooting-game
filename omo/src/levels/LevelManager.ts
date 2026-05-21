import { levelData } from './level-data'

type LevelDefinition = (typeof levelData)[keyof typeof levelData]

export class LevelManager {
  current: LevelDefinition = levelData[1]
  remainingEnemies: number = levelData[1].enemyCount

  load(level: keyof typeof levelData) {
    this.current = levelData[level]
    this.remainingEnemies = this.current.enemyCount
  }

  consumeEnemy() {
    this.remainingEnemies = Math.max(0, this.remainingEnemies - 1)
  }

  clearRemainingEnemies() {
    this.remainingEnemies = 0
  }

  resetCurrentLevel() {
    this.remainingEnemies = this.current.enemyCount
  }

  hasNextLevel() {
    const nextLevel = (this.current.levelNumber + 1) as keyof typeof levelData
    return Boolean(levelData[nextLevel])
  }

  peekNextLevel() {
    const nextLevel = (this.current.levelNumber + 1) as keyof typeof levelData
    return levelData[nextLevel] ?? null
  }

  advance() {
    const nextLevel = (this.current.levelNumber + 1) as keyof typeof levelData
    const nextDefinition = levelData[nextLevel]

    if (!nextDefinition) {
      return false
    }

    this.current = nextDefinition
    this.remainingEnemies = nextDefinition.enemyCount
    return true
  }
}
