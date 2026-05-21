export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = { w: false, a: false, s: false, d: false };
    this.lookDelta = { x: 0, y: 0 };
    this.shooting = false;
    this.shootPressed = false;
    this.pausePressed = false;
    this.pointerLocked = false;

    this._setupListeners();
  }

  _setupListeners() {
    document.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (this.keys.hasOwnProperty(key)) this.keys[key] = true;
      if (key === 'escape') this.pausePressed = true;
    });

    document.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      if (this.keys.hasOwnProperty(key)) this.keys[key] = false;
    });

    document.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        this.shooting = true;
        this.shootPressed = true;
      }
    });

    document.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.shooting = false;
    });

    document.addEventListener('mousemove', (e) => {
      if (this.pointerLocked) {
        this.lookDelta.x += e.movementX;
        this.lookDelta.y += e.movementY;
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
    });
    document.addEventListener('pointerlockerror', () => {
      this.pointerLocked = false;
      this.onPointerLockError?.();
    });

    this.canvas.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  requestPointerLock() {
    try {
      const p = this.canvas.requestPointerLock?.();
      if (p && typeof p.catch === 'function') {
        p.catch(() => { this.onPointerLockError?.(); });
      }
    } catch (e) {
      this.onPointerLockError?.();
    }
  }

  consumeShootPressed() {
    const v = this.shootPressed;
    this.shootPressed = false;
    return v;
  }

  consumePausePressed() {
    const v = this.pausePressed;
    this.pausePressed = false;
    return v;
  }
}
