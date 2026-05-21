import { Color3, MeshBuilder, PointLight, StandardMaterial, type Scene, type UniversalCamera, Vector3 } from '@babylonjs/core'

type FlashType = 'laser' | 'shotgun' | 'rocket'

const flashConfigs: Record<FlashType, { radius: number; intensity: number; color: Color3 }> = {
  laser: { radius: 0.04, intensity: 0.5, color: new Color3(0, 1, 1) },
  shotgun: { radius: 0.08, intensity: 1.0, color: new Color3(1, 0.67, 0) },
  rocket: { radius: 0.12, intensity: 1.5, color: new Color3(1, 0.27, 0) }
}

export class MuzzleFlash {
  constructor(private readonly scene: Scene) {}

  flash(camera: UniversalCamera, weaponType: FlashType) {
    const config = flashConfigs[weaponType]
    const forward = camera.getDirection(Vector3.Forward())
    const pos = camera.position.add(forward.scale(0.5)).subtract(new Vector3(0, 0.15, 0))

    const sphere = MeshBuilder.CreateSphere('muzzle-flash', { diameter: config.radius * 2, segments: 6 }, this.scene)
    sphere.position = pos

    const mat = new StandardMaterial('muzzle-flash-mat', this.scene)
    mat.emissiveColor = config.color
    mat.disableLighting = true
    sphere.material = mat

    const light = new PointLight('muzzle-light', pos, this.scene)
    light.intensity = config.intensity
    light.range = 8
    light.diffuse = config.color

    setTimeout(() => {
      sphere.dispose()
      mat.dispose()
      light.dispose()
    }, 100)
  }
}
