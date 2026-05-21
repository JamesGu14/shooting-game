import { Color3, MeshBuilder, StandardMaterial, type Scene, type Vector3, Vector3 as V3 } from '@babylonjs/core'

export type WeaponTrailType = 'laser' | 'shotgun' | 'rocket'

export class BulletTrail {
  constructor(private readonly scene: Scene) {}

  spawn(origin: Vector3, end: Vector3, weaponType: WeaponTrailType) {
    if (weaponType === 'shotgun') {
      this.spawnShotgunTrails(origin, end)
    } else if (weaponType === 'rocket') {
      this.spawnRocketTrail(origin, end)
    } else {
      this.spawnLaserTrail(origin, end)
    }
  }

  private spawnLaserTrail(origin: Vector3, end: Vector3) {
    const tube = MeshBuilder.CreateTube('laser-trail', {
      path: [origin.clone(), end.clone()],
      radius: 0.015,
      tessellation: 6,
      updatable: false
    }, this.scene)

    const mat = new StandardMaterial('laser-trail-mat', this.scene)
    mat.emissiveColor = new Color3(0, 0.8, 1)
    mat.diffuseColor = new Color3(0, 0.3, 0.5)
    mat.disableLighting = true
    mat.alpha = 0.85
    tube.material = mat

    const glow = MeshBuilder.CreateTube('laser-glow', {
      path: [origin.clone(), end.clone()],
      radius: 0.04,
      tessellation: 6,
      updatable: false
    }, this.scene)

    const glowMat = new StandardMaterial('laser-glow-mat', this.scene)
    glowMat.emissiveColor = new Color3(0, 0.3, 0.6)
    glowMat.disableLighting = true
    glowMat.alpha = 0.25
    glow.material = glowMat

    setTimeout(() => {
      tube.dispose()
      mat.dispose()
      glow.dispose()
      glowMat.dispose()
    }, 200)
  }

  private spawnShotgunTrails(origin: Vector3, end: Vector3) {
    for (let i = 0; i < 5; i++) {
      const ox = (Math.random() - 0.5) * 0.4
      const oy = (Math.random() - 0.5) * 0.4
      const endOffset = end.clone().add(new V3(ox, oy, 0))

      const tube = MeshBuilder.CreateTube(`pellet-${i}`, {
        path: [origin.clone(), endOffset],
        radius: 0.01,
        tessellation: 4,
        updatable: false
      }, this.scene)

      const mat = new StandardMaterial(`pellet-mat-${i}`, this.scene)
      mat.emissiveColor = new Color3(1, 0.6, 0.15)
      mat.disableLighting = true
      mat.alpha = 0.7
      tube.material = mat

      setTimeout(() => {
        tube.dispose()
        mat.dispose()
      }, 180)
    }

    this.spawnImpactSparks(end, new Color3(1, 0.7, 0.2))
  }

  private spawnRocketTrail(origin: Vector3, end: Vector3) {
    const tube = MeshBuilder.CreateTube('rocket-trail', {
      path: [origin.clone(), end.clone()],
      radius: 0.06,
      tessellation: 8,
      updatable: false
    }, this.scene)

    const mat = new StandardMaterial('rocket-trail-mat', this.scene)
    mat.emissiveColor = new Color3(1, 0.35, 0.05)
    mat.diffuseColor = new Color3(0.8, 0.2, 0)
    mat.disableLighting = true
    mat.alpha = 0.75
    tube.material = mat

    const outerGlow = MeshBuilder.CreateTube('rocket-glow', {
      path: [origin.clone(), end.clone()],
      radius: 0.12,
      tessellation: 8,
      updatable: false
    }, this.scene)

    const glowMat = new StandardMaterial('rocket-glow-mat', this.scene)
    glowMat.emissiveColor = new Color3(0.5, 0.12, 0)
    glowMat.disableLighting = true
    glowMat.alpha = 0.2
    outerGlow.material = glowMat

    const direction = end.subtract(origin)
    const pathLen = direction.length()
    const segments = Math.min(6, Math.floor(pathLen / 2))
    const dir = direction.normalize()

    for (let i = 0; i < segments; i++) {
      const t = (i + 0.5) / segments
      const pos = origin.clone().add(dir.scale(pathLen * t))
      const puff = MeshBuilder.CreateSphere(`smoke-${i}`, { diameter: 0.15 + Math.random() * 0.1, segments: 4 }, this.scene)
      puff.position = pos.clone().add(new V3(
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1
      ))

      const puffMat = new StandardMaterial(`smoke-mat-${i}`, this.scene)
      puffMat.emissiveColor = new Color3(0.4, 0.15, 0.05)
      puffMat.disableLighting = true
      puffMat.alpha = 0.3
      puff.material = puffMat

      setTimeout(() => {
        puff.dispose()
        puffMat.dispose()
      }, 300 + i * 50)
    }

    setTimeout(() => {
      tube.dispose()
      mat.dispose()
      outerGlow.dispose()
      glowMat.dispose()
    }, 350)
  }

  private spawnImpactSparks(pos: Vector3, color: Color3) {
    for (let i = 0; i < 4; i++) {
      const spark = MeshBuilder.CreateSphere(`spark-${i}`, { diameter: 0.04, segments: 3 }, this.scene)
      spark.position = pos.clone().add(new V3(
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.2
      ))

      const sparkMat = new StandardMaterial(`spark-mat-${i}`, this.scene)
      sparkMat.emissiveColor = color
      sparkMat.disableLighting = true
      spark.material = sparkMat

      setTimeout(() => {
        spark.dispose()
        sparkMat.dispose()
      }, 150)
    }
  }
}
