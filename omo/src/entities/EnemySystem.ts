import {
  type AbstractMesh,
  Color3,
  type Scene,
  StandardMaterial,
  type TransformNode,
  type Vector3,
  Vector3 as BabylonVector3,
  Ray
} from '@babylonjs/core'
import { buildRobot } from '../scene/buildRobot'
import { enemyStats } from './enemies'

export type RuntimeEnemy = {
  id: string
  root: TransformNode
  hp: number
  damage: number
  speed: number
  alive: boolean
  nextContactDamageAt: number
}

const CONTACT_DISTANCE = 1.35
const STOP_DISTANCE = 1.1
const ARENA_HALF = 13.5
const COLLISION_RADIUS = 0.5

export class EnemySystem {
  private readonly enemies = new Map<string, RuntimeEnemy>()
  private idCounter = 0
  private scene: Scene | null = null

  get remaining() {
    let count = 0

    for (const enemy of this.enemies.values()) {
      if (enemy.alive) count += 1
    }

    return count
  }

  getPositions(): Array<{ x: number; z: number; alive: boolean }> {
    const result: Array<{ x: number; z: number; alive: boolean }> = []

    for (const enemy of this.enemies.values()) {
      result.push({ x: enemy.root.position.x, z: enemy.root.position.z, alive: enemy.alive })
    }

    return result
  }

  reset(count: number, scene?: Scene) {
    this.disposeAll()

    if (!scene) return
    this.scene = scene

    const columns = Math.min(4, Math.max(1, count))
    const spacing = 3.6
    const rowSpacing = 3.4

    for (let index = 0; index < count; index += 1) {
      const row = Math.floor(index / columns)
      const column = index % columns
      const x = (column - (columns - 1) / 2) * spacing
      const z = 6 + row * rowSpacing

      this.spawnEnemy(scene, new BabylonVector3(x, 0.55, z), index)
    }
  }

  update(playerPosition: Vector3, deltaSeconds: number, nowSeconds: number) {
    let contactDamage = 0

    for (const enemy of this.enemies.values()) {
      if (!enemy.alive) continue

      const toPlayer = playerPosition.subtract(enemy.root.position)
      toPlayer.y = 0
      const distance = toPlayer.length()

      if (distance > STOP_DISTANCE) {
        const direction = distance === 0 ? BabylonVector3.Zero() : toPlayer.scale(1 / distance)
        const movementDistance = Math.min(distance - STOP_DISTANCE, enemy.speed * deltaSeconds)
        const newPos = enemy.root.position.add(direction.scale(movementDistance))

        newPos.x = Math.max(-ARENA_HALF, Math.min(ARENA_HALF, newPos.x))
        newPos.z = Math.max(-ARENA_HALF, Math.min(ARENA_HALF, newPos.z))

        if (this.scene && movementDistance > 0.01) {
          const rayOrigin = new BabylonVector3(enemy.root.position.x, 0.5, enemy.root.position.z)
          const rayDir = new BabylonVector3(direction.x, 0, direction.z)
          const ray = new Ray(rayOrigin, rayDir, movementDistance + COLLISION_RADIUS)

          const hit = this.scene.pickWithRay(ray, (mesh) => {
            const name = mesh.name
            return mesh.checkCollisions === true && !name.startsWith('robot') && !name.startsWith('enemy')
          })

          if (hit?.hit && hit.distance < COLLISION_RADIUS + movementDistance * 0.5) {
            const slideDirX = new BabylonVector3(direction.z, 0, -direction.x)
            const slideX = enemy.root.position.add(slideDirX.scale(movementDistance))
            slideX.x = Math.max(-ARENA_HALF, Math.min(ARENA_HALF, slideX.x))
            slideX.z = Math.max(-ARENA_HALF, Math.min(ARENA_HALF, slideX.z))

            const slideRay = new Ray(rayOrigin, slideDirX, movementDistance + COLLISION_RADIUS)
            const slideHit = this.scene.pickWithRay(
              slideRay,
              (mesh) => mesh.checkCollisions === true && !mesh.name.startsWith('robot') && !mesh.name.startsWith('enemy')
            )

            if (!slideHit?.hit || slideHit.distance > COLLISION_RADIUS + movementDistance * 0.5) {
              enemy.root.position.x = slideX.x
              enemy.root.position.z = slideX.z
            }
          } else {
            enemy.root.position.x = newPos.x
            enemy.root.position.z = newPos.z
          }
        } else {
          enemy.root.position.x = newPos.x
          enemy.root.position.z = newPos.z
        }
      }

      enemy.root.lookAt(new BabylonVector3(playerPosition.x, enemy.root.position.y, playerPosition.z))

      if (distance <= CONTACT_DISTANCE && nowSeconds >= enemy.nextContactDamageAt) {
        contactDamage += enemy.damage
        enemy.nextContactDamageAt = nowSeconds + 0.75
      }
    }

    return contactDamage
  }

  applyHit(enemyId: string, damage: number) {
    const enemy = this.enemies.get(enemyId)
    if (!enemy?.alive) return false

    enemy.hp = Math.max(0, enemy.hp - Math.max(0, damage))

    if (enemy.hp > 0) {
      return false
    }

    enemy.alive = false
    enemy.root.dispose()
    return true
  }

  flashEnemy(enemyId: string) {
    const enemy = this.enemies.get(enemyId)
    if (!enemy?.alive) return

    const meshes = enemy.root.getChildMeshes()
    for (const mesh of meshes) {
      const mat = mesh.material as StandardMaterial | null
      if (!mat) continue
      const original = mat.emissiveColor.clone()
      mat.emissiveColor = new Color3(1, 0.3, 0.3)
      setTimeout(() => {
        if (enemy.alive) mat.emissiveColor = original
      }, 120)
    }
  }

  getEnemyIdFromMesh(mesh: AbstractMesh | null | undefined) {
    let current: AbstractMesh | null | undefined = mesh

    while (current) {
      const enemyId = current.metadata?.enemyId as string | undefined
      if (enemyId) return enemyId
      current = current.parent as AbstractMesh | null | undefined
    }

    return null
  }

  clearForDebug() {
    this.disposeAll()
  }

  private spawnEnemy(scene: Scene, position: Vector3, index: number) {
    const archetypes = ['patrol', 'assault', 'sniper', 'shield'] as const
    const archetype = archetypes[index % archetypes.length]
    const stats = enemyStats[archetype]
    const enemyId = `enemy-${this.idCounter}`
    this.idCounter += 1

    const root = buildRobot(scene, archetype)
    root.name = enemyId
    root.position.copyFrom(position)

    const material = new StandardMaterial(`${enemyId}-material`, scene)
    material.diffuseColor =
      archetype === 'assault'
        ? new Color3(0.72, 0.34, 0.34)
        : archetype === 'sniper'
          ? new Color3(0.44, 0.7, 0.82)
          : archetype === 'shield'
            ? new Color3(0.62, 0.58, 0.3)
            : new Color3(0.55, 0.6, 0.68)

    for (const mesh of root.getChildMeshes()) {
      mesh.metadata = { ...mesh.metadata, enemyId }
      mesh.material = material
      mesh.isPickable = true
    }

    this.enemies.set(enemyId, {
      id: enemyId,
      root,
      hp: stats.hp,
      damage: stats.damage,
      speed: archetype === 'assault' ? 2.2 : archetype === 'shield' ? 1.2 : 1.7,
      alive: true,
      nextContactDamageAt: 0
    })
  }

  private disposeAll() {
    for (const enemy of this.enemies.values()) {
      enemy.root.dispose()
    }

    this.enemies.clear()
  }
}
