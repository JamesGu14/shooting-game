import type { Scene, UniversalCamera } from '@babylonjs/core'
import type { WeaponKey } from '../entities/WeaponSystem'
import { type BulletTrail } from '../scene/BulletTrail'
import { type MuzzleFlash } from '../scene/MuzzleFlash'
import type { GameApp } from './GameApp'
import type { InputManager } from './InputManager'

const WEAPON_SLOTS: WeaponKey[] = ['laser', 'shotgun', 'rocket']

type CombatLoopOptions = {
  scene: Scene
  camera: UniversalCamera
  input: InputManager
  app: GameApp
  bulletTrail: BulletTrail
  muzzleFlash: MuzzleFlash
  onLevelCleared: (hasNextLevel: boolean) => void
  onPlayerDied: () => void
}

export class CombatLoop {
  private readonly scene: Scene
  private readonly camera: UniversalCamera
  private readonly input: InputManager
  private readonly app: GameApp
  private readonly bulletTrail: BulletTrail
  private readonly muzzleFlash: MuzzleFlash
  private readonly onLevelCleared: (hasNextLevel: boolean) => void
  private readonly onPlayerDied: () => void

  constructor(options: CombatLoopOptions) {
    this.scene = options.scene
    this.camera = options.camera
    this.input = options.input
    this.app = options.app
    this.bulletTrail = options.bulletTrail
    this.muzzleFlash = options.muzzleFlash
    this.onLevelCleared = options.onLevelCleared
    this.onPlayerDied = options.onPlayerDied
  }

  syncLevelScene() {
    this.camera.position.set(0, 1.6, -8)
    this.camera.rotation.set(0, 0, 0)
    this.app.enemies.reset(this.app.levels.remainingEnemies, this.scene)
  }

  update(deltaSeconds: number, nowSeconds: number) {
    this.app.weapons.update(deltaSeconds)

    if (this.app.state.state !== 'playing') {
      return
    }

    if (this.input.consumeDebugSkipLevel()) {
      const hasNextLevel = this.app.debugClearLevel()
      void document.exitPointerLock?.()
      this.onLevelCleared(hasNextLevel)
      return
    }

    const slot = this.input.consumeWeaponSlot()
    if (slot !== null) {
      const weapon = WEAPON_SLOTS[slot - 1]
      if (weapon && this.app.player.hasWeapon(weapon)) {
        this.app.player.activeWeapon = weapon
      }
    }

    const contactDamage = this.app.enemies.update(this.camera.position, deltaSeconds, nowSeconds)
    if (contactDamage > 0) {
      const died = this.app.player.applyDamage(contactDamage)

      if (died) {
        this.app.handlePlayerDeath()
        void document.exitPointerLock?.()
        this.onPlayerDied()
        return
      }
    }

    const intent = this.input.getIntent()
    if (!intent.firing || !this.app.weapons.tryFire(this.app.player.activeWeapon, nowSeconds)) {
      return
    }

    this.muzzleFlash.flash(this.camera, this.app.player.activeWeapon)

    const ray = this.camera.getForwardRay(40)
    const shot = this.scene.pickWithRay(
      ray,
      mesh => Boolean(this.app.enemies.getEnemyIdFromMesh(mesh))
    )

    const hitPoint = shot?.pickedPoint ?? ray.origin.add(ray.direction.scale(40))
    this.bulletTrail.spawn(ray.origin, hitPoint, this.app.player.activeWeapon)

    const enemyId = this.app.enemies.getEnemyIdFromMesh(shot?.pickedMesh)
    if (!enemyId) return

    this.app.enemies.flashEnemy(enemyId)
    const defeated = this.app.registerEnemyHit(enemyId, this.app.weapons.getDamage(this.app.player.activeWeapon))
    if (!defeated || this.app.levels.remainingEnemies > 0) return

    const hasNextLevel = this.app.completeCurrentLevel()
    void document.exitPointerLock?.()
    this.onLevelCleared(hasNextLevel)
  }
}
