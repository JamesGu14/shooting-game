import {
  Color3,
  MeshBuilder,
  StandardMaterial,
  type Scene,
  type UniversalCamera,
  Vector3
} from '@babylonjs/core'

type WeaponModel = 'laser' | 'shotgun' | 'rocket'

export class WeaponViewModel {
  private readonly scene: Scene
  private readonly camera: UniversalCamera
  private currentModel: WeaponModel = 'laser'
  private currentRoot: import('@babylonjs/core').AbstractMesh | null = null

  constructor(scene: Scene, camera: UniversalCamera) {
    this.scene = scene
    this.camera = camera
    this.spawnModel('laser')
  }

  setWeapon(weapon: WeaponModel) {
    if (weapon === this.currentModel) return
    this.disposeModel()
    this.currentModel = weapon
    this.spawnModel(weapon)
  }

  private spawnModel(weapon: WeaponModel) {
    const gunMat = new StandardMaterial(`gun-mat-${weapon}`, this.scene)
    gunMat.diffuseColor = new Color3(0.25, 0.25, 0.28)
    gunMat.specularColor = new Color3(0.6, 0.6, 0.65)
    gunMat.specularPower = 32

    const accentMat = new StandardMaterial(`gun-accent-${weapon}`, this.scene)
    accentMat.diffuseColor = weapon === 'laser'
      ? new Color3(0.1, 0.35, 0.7)
      : weapon === 'shotgun'
        ? new Color3(0.55, 0.35, 0.12)
        : new Color3(0.6, 0.15, 0.08)
    accentMat.specularColor = new Color3(0.4, 0.4, 0.4)

    const skinMat = new StandardMaterial(`gun-hand-${weapon}`, this.scene)
    skinMat.diffuseColor = new Color3(0.85, 0.7, 0.55)
    skinMat.specularColor = new Color3(0.15, 0.15, 0.15)

    if (weapon === 'laser') {
      this.currentRoot = buildLaser(this.scene, this.camera, gunMat, accentMat, skinMat)
    } else if (weapon === 'shotgun') {
      this.currentRoot = buildShotgun(this.scene, this.camera, gunMat, accentMat, skinMat)
    } else {
      this.currentRoot = buildRocket(this.scene, this.camera, gunMat, accentMat, skinMat)
    }
  }

  private disposeModel() {
    if (!this.currentRoot) return
    this.currentRoot.dispose()
    this.currentRoot = null
  }

  dispose() {
    this.disposeModel()
  }
}

function np(mesh: import('@babylonjs/core').AbstractMesh) {
  mesh.isPickable = false
  return mesh
}

function buildLaser(scene: Scene, camera: UniversalCamera, mat: StandardMaterial, accent: StandardMaterial, skin: StandardMaterial) {
  const root = np(MeshBuilder.CreateBox('vgun-root', { width: 0.18, height: 0.14, depth: 1.4 }, scene))
  root.parent = camera
  root.position.set(0.42, -0.32, -0.7)
  root.rotation.y = -0.03
  root.material = mat

  const barrel = np(MeshBuilder.CreateCylinder('vbarrel', { height: 0.6, diameter: 0.06, tessellation: 8 }, scene))
  barrel.parent = root
  barrel.rotation.x = Math.PI / 2
  barrel.position.z = -0.95
  barrel.position.y = 0.02
  barrel.material = accent

  const muzzleTip = np(MeshBuilder.CreateCylinder('vmuzzle', { height: 0.04, diameter: 0.08, tessellation: 8 }, scene))
  muzzleTip.parent = root
  muzzleTip.rotation.x = Math.PI / 2
  muzzleTip.position.z = -1.26
  muzzleTip.material = accent

  const scope = np(MeshBuilder.CreateBox('vscope', { width: 0.06, height: 0.1, depth: 0.22 }, scene))
  scope.parent = root
  scope.position.set(0, 0.12, -0.15)
  scope.material = accent

  const scopeLens = np(MeshBuilder.CreateCylinder('vscope-lens', { height: 0.02, diameter: 0.05, tessellation: 8 }, scene))
  scopeLens.parent = scope
  scopeLens.rotation.x = Math.PI / 2
  scopeLens.position.z = -0.12
  scopeLens.material = accent

  const grip = np(MeshBuilder.CreateBox('vgrip', { width: 0.08, height: 0.28, depth: 0.12 }, scene))
  grip.parent = root
  grip.position.set(0, -0.18, 0.15)
  grip.rotation.x = -0.25
  grip.material = mat

  const hand = np(MeshBuilder.CreateBox('vhand', { width: 0.18, height: 0.1, depth: 0.14 }, scene))
  hand.parent = root
  hand.position.set(0, -0.3, 0.15)
  hand.material = skin

  const energyCell = np(MeshBuilder.CreateBox('vcell', { width: 0.08, height: 0.12, depth: 0.2 }, scene))
  energyCell.parent = root
  energyCell.position.set(0, -0.08, -0.35)
  energyCell.material = accent

  return root
}

function buildShotgun(scene: Scene, camera: UniversalCamera, mat: StandardMaterial, accent: StandardMaterial, skin: StandardMaterial) {
  const root = np(MeshBuilder.CreateBox('vgun-root', { width: 0.2, height: 0.16, depth: 1.2 }, scene))
  root.parent = camera
  root.position.set(0.42, -0.32, -0.65)
  root.material = mat

  const barrel1 = np(MeshBuilder.CreateCylinder('vbarrel1', { height: 0.7, diameter: 0.06, tessellation: 8 }, scene))
  barrel1.parent = root
  barrel1.rotation.x = Math.PI / 2
  barrel1.position.z = -0.88
  barrel1.position.y = 0.04
  barrel1.material = mat

  const barrel2 = np(MeshBuilder.CreateCylinder('vbarrel2', { height: 0.7, diameter: 0.06, tessellation: 8 }, scene))
  barrel2.parent = root
  barrel2.rotation.x = Math.PI / 2
  barrel2.position.z = -0.88
  barrel2.position.y = -0.04
  barrel2.material = mat

  const pump = np(MeshBuilder.CreateBox('vpump', { width: 0.16, height: 0.14, depth: 0.2 }, scene))
  pump.parent = root
  pump.position.z = -0.45
  pump.position.y = -0.05
  pump.material = accent

  const pumpGrip = np(MeshBuilder.CreateBox('vpump-grip', { width: 0.06, height: 0.14, depth: 0.08 }, scene))
  pumpGrip.parent = pump
  pumpGrip.position.y = -0.12
  pumpGrip.material = skin

  const grip = np(MeshBuilder.CreateBox('vgrip', { width: 0.08, height: 0.3, depth: 0.1 }, scene))
  grip.parent = root
  grip.position.set(0, -0.2, 0.2)
  grip.rotation.x = -0.3
  grip.material = mat

  const hand = np(MeshBuilder.CreateBox('vhand', { width: 0.2, height: 0.1, depth: 0.14 }, scene))
  hand.parent = root
  hand.position.set(0, -0.33, 0.2)
  hand.material = skin

  const stock = np(MeshBuilder.CreateBox('vstock', { width: 0.1, height: 0.14, depth: 0.35 }, scene))
  stock.parent = root
  stock.position.z = 0.68
  stock.position.y = -0.02
  stock.material = accent

  const triggerGuard = np(MeshBuilder.CreateBox('vtrigger', { width: 0.04, height: 0.06, depth: 0.12 }, scene))
  triggerGuard.parent = root
  triggerGuard.position.set(0, -0.1, 0.08)
  triggerGuard.material = mat

  return root
}

function buildRocket(scene: Scene, camera: UniversalCamera, mat: StandardMaterial, accent: StandardMaterial, skin: StandardMaterial) {
  const root = np(MeshBuilder.CreateBox('vgun-root', { width: 0.3, height: 0.22, depth: 1.5 }, scene))
  root.parent = camera
  root.position.set(0.45, -0.35, -0.75)
  root.material = mat

  const tube = np(MeshBuilder.CreateCylinder('vtube', { height: 1.6, diameter: 0.16, tessellation: 10 }, scene))
  tube.parent = root
  tube.rotation.x = Math.PI / 2
  tube.position.z = -0.08
  tube.material = accent

  const muzzleRing = np(MeshBuilder.CreateTorus('vmuzzle-ring', { diameter: 0.2, thickness: 0.03, tessellation: 12 }, scene))
  muzzleRing.parent = root
  muzzleRing.position.z = -0.9
  muzzleRing.material = accent

  const sight = np(MeshBuilder.CreateBox('vsight', { width: 0.06, height: 0.12, depth: 0.06 }, scene))
  sight.parent = root
  sight.position.set(0, 0.17, -0.25)
  sight.material = accent

  const sightDot = np(MeshBuilder.CreateSphere('vsight-dot', { diameter: 0.03, segments: 4 }, scene))
  sightDot.parent = sight
  sightDot.position.z = -0.04
  sightDot.position.y = -0.04

  const grip = np(MeshBuilder.CreateBox('vgrip', { width: 0.1, height: 0.32, depth: 0.1 }, scene))
  grip.parent = root
  grip.position.set(0, -0.22, 0.2)
  grip.rotation.x = -0.2
  grip.material = mat

  const hand = np(MeshBuilder.CreateBox('vhand', { width: 0.22, height: 0.12, depth: 0.16 }, scene))
  hand.parent = root
  hand.position.set(0, -0.38, 0.2)
  hand.material = skin

  const foreGrip = np(MeshBuilder.CreateBox('vforegrip', { width: 0.08, height: 0.2, depth: 0.08 }, scene))
  foreGrip.parent = root
  foreGrip.position.set(0, -0.18, -0.3)
  foreGrip.rotation.x = 0.15
  foreGrip.material = mat

  const foreHand = np(MeshBuilder.CreateBox('vforehand', { width: 0.16, height: 0.1, depth: 0.12 }, scene))
  foreHand.parent = root
  foreHand.position.set(0, -0.28, -0.3)
  foreHand.material = skin

  const shoulderPad = np(MeshBuilder.CreateBox('vpad', { width: 0.14, height: 0.1, depth: 0.2 }, scene))
  shoulderPad.parent = root
  shoulderPad.position.z = 0.75
  shoulderPad.position.y = 0.04
  shoulderPad.material = accent

  return root
}
