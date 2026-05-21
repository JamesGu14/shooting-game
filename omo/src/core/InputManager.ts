import type { UniversalCamera } from '@babylonjs/core'

export type InputIntent = {
  moveX: number
  moveZ: number
  firing: boolean
}

export class InputManager {
  private readonly pressedKeys = new Set<string>()
  private firing = false
  private debugSkipQueued = false
  private pendingWeaponSlot: number | null = null

  constructor(private readonly canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
    window.addEventListener('mouseup', this.handlePointerUp)
    window.addEventListener('blur', this.handleBlur)
    this.canvas.addEventListener('mousedown', this.handlePointerDown)
  }

  async requestPointerLock() {
    await Promise.resolve(this.canvas.requestPointerLock())
  }

  bindCamera(camera: UniversalCamera) {
    camera.keysUp = [87]
    camera.keysDown = [83]
    camera.keysLeft = [65]
    camera.keysRight = [68]
  }

  getIntent(): InputIntent {
    const moveX = (this.pressedKeys.has('KeyD') ? 1 : 0) - (this.pressedKeys.has('KeyA') ? 1 : 0)
    const moveZ = (this.pressedKeys.has('KeyW') ? 1 : 0) - (this.pressedKeys.has('KeyS') ? 1 : 0)

    return {
      moveX,
      moveZ,
      firing: this.firing
    }
  }

  consumeDebugSkipLevel() {
    const queued = this.debugSkipQueued
    this.debugSkipQueued = false
    return queued
  }

  consumeWeaponSlot(): number | null {
    const slot = this.pendingWeaponSlot
    this.pendingWeaponSlot = null
    return slot
  }

  private handleKeyDown = (event: KeyboardEvent) => {
    this.pressedKeys.add(event.code)

    if (event.code === 'KeyN') {
      this.debugSkipQueued = true
    }

    if (event.code === 'Digit1') this.pendingWeaponSlot = 1
    if (event.code === 'Digit2') this.pendingWeaponSlot = 2
    if (event.code === 'Digit3') this.pendingWeaponSlot = 3
  }

  private handleKeyUp = (event: KeyboardEvent) => {
    this.pressedKeys.delete(event.code)
  }

  private handlePointerDown = (event: MouseEvent) => {
    if (event.button !== 0) return
    this.firing = true
  }

  private handlePointerUp = (event: MouseEvent) => {
    if (event.button !== 0) return
    this.firing = false
  }

  private handleBlur = () => {
    this.pressedKeys.clear()
    this.firing = false
  }
}
