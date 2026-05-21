import { EnemySystem } from '../entities/EnemySystem'
import { Player } from '../entities/Player'
import { WeaponSystem } from '../entities/WeaponSystem'
import { LevelManager } from '../levels/LevelManager'
import { GameStateMachine } from './GameStateMachine'

export class GameApp {
  readonly state = new GameStateMachine()
  readonly levels = new LevelManager()
  readonly player = new Player()
  readonly weapons = new WeaponSystem()
  readonly enemies = new EnemySystem()

  constructor() {
    this.resetCurrentLevelState()
  }

  start() {
    this.resetCurrentLevelState()
    this.state.startRequested()
  }

  pointerLockAcquired() {
    this.state.pointerLockAcquired()
  }

  pauseFromPointerLockLoss(reason: 'escape' | 'blur' | 'tab') {
    this.state.pointerLockLost(reason)
  }

  resume() {
    this.state.resumeRequested()
  }

  restartLevel() {
    this.resetCurrentLevelState()
    this.state.startRequested()
  }

  registerEnemyHit(enemyId: string, damage: number) {
    const defeated = this.enemies.applyHit(enemyId, damage)
    if (!defeated) return false

    this.levels.consumeEnemy()
    return true
  }

  completeCurrentLevel() {
    const hasNextLevel = this.levels.hasNextLevel()
    this.state.levelCompleted(hasNextLevel)
    return hasNextLevel
  }

  advanceToNextLevel() {
    const previousChapter = this.levels.current.chapter
    const advanced = this.levels.advance()

    if (!advanced) {
      return { advanced: false, previousChapter }
    }

    this.prepareRunFromLoadedLevel()
    this.state.startRequested()

    return { advanced: true, previousChapter }
  }

  handlePlayerDeath() {
    this.state.playerDied()
  }

  returnToMenu() {
    this.state.returnToMenu()
  }

  debugClearLevel() {
    this.enemies.clearForDebug()
    this.levels.clearRemainingEnemies()
    return this.completeCurrentLevel()
  }

  private resetCurrentLevelState() {
    this.levels.resetCurrentLevel()
    this.prepareRunFromLoadedLevel()
  }

  private prepareRunFromLoadedLevel() {
    this.player.reset()
    this.weapons.reset()
    this.enemies.reset(this.levels.remainingEnemies)
  }
}
