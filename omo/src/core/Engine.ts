import {
  Color3,
  Engine,
  HemisphericLight,
  Scene,
  UniversalCamera,
  Vector3
} from '@babylonjs/core'

export function createEngine(canvas: HTMLCanvasElement) {
  const engine = new Engine(canvas, true)
  const scene = new Scene(engine)
  scene.clearColor.set(0.04, 0.06, 0.12, 1)
  scene.collisionsEnabled = true
  scene.gravity = new Vector3(0, -0.2, 0)

  const camera = new UniversalCamera('player-camera', new Vector3(0, 1.6, -8), scene)
  camera.attachControl(canvas, true)
  camera.speed = 0.35
  camera.minZ = 0.1
  camera.applyGravity = true
  camera.checkCollisions = true
  camera.ellipsoid = new Vector3(0.4, 0.9, 0.4)

  const light = new HemisphericLight('hemi-light', new Vector3(0, 1, 0), scene)
  light.diffuse = new Color3(0.7, 0.8, 1)
  light.intensity = 0.9

  return { engine, scene, camera }
}
