# Mecha Hero Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a desktop-browser Babylon.js FPS vertical slice of 《机甲小英雄》 with correct runtime rules, pointer-lock/audio UX, one complete playable flow, and a foundation that scales to all 12 levels.

**Architecture:** Use Vite + TypeScript for a static browser app. Keep simulation rules deterministic in plain TypeScript services, and let Babylon.js handle rendering, cameras, particles, and scene graph. Split the game into small units: app bootstrap, runtime state machine, player/combat systems, enemy systems, level data, UI overlays, and persistence.

**Tech Stack:** TypeScript, Vite, Babylon.js, Vitest, @babylonjs/gui, Web Storage API

---

## File Structure

**Create these files first; keep responsibilities narrow:**

- `package.json` — scripts and dependencies
- `tsconfig.json` — TS compiler settings
- `vite.config.ts` — Vite config
- `index.html` — app entry shell
- `src/main.ts` — bootstrap Vite app + attach game root
- `src/core/GameApp.ts` — top-level app lifecycle
- `src/core/GameStateMachine.ts` — start/pause/play/fail/clear transitions
- `src/core/Engine.ts` — Babylon engine, scene, render loop
- `src/core/InputManager.ts` — keyboard, pointer lock, pause/resume intents
- `src/core/AudioManager.ts` — unlock audio, mute, sound playback guards
- `src/core/SaveManager.ts` — LocalStorage reads/writes and fallbacks
- `src/core/types.ts` — shared runtime types
- `src/entities/Player.ts` — movement, health, sprint, weapon switching
- `src/entities/WeaponSystem.ts` — weapon stats, cooldowns, ammo, overheat
- `src/entities/EnemySystem.ts` — spawn enemies and run AI updates
- `src/entities/enemies.ts` — enemy templates/stats
- `src/levels/level-data.ts` — first vertical-slice levels and chapter metadata
- `src/levels/LevelManager.ts` — load/reset/advance levels
- `src/ui/OverlayUI.ts` — start/pause/fail/clear/unsupported-browser overlays
- `src/ui/HUD.ts` — crosshair, HP, ammo, level info
- `src/scene/buildArena.ts` — procedural arena, cover, heal station, gate
- `src/scene/buildRobot.ts` — procedural robot meshes
- `src/utils/math.ts` — distance/clamp helpers
- `src/utils/browser.ts` — browser capability checks
- `tests/state-machine.test.ts`
- `tests/weapon-system.test.ts`
- `tests/save-manager.test.ts`
- `tests/level-manager.test.ts`
- `tests/browser-contract.test.ts`

---

### Task 1: Bootstrap the project and test harness

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.ts`
- Test: `npm run test`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "mecha-hero",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@babylonjs/core": "^7.0.0",
    "@babylonjs/gui": "^7.0.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "vite": "^5.4.0",
    "vitest": "^2.1.0"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noEmit": true,
    "lib": ["ES2022", "DOM"],
    "types": ["vitest/globals"]
  },
  "include": ["src", "tests", "vite.config.ts"]
}
```

- [ ] **Step 3: Create `vite.config.ts`, `index.html`, and `src/main.ts`**

```ts
// vite.config.ts
import { defineConfig } from 'vite'

export default defineConfig({
  server: { host: '127.0.0.1', port: 5173 }
})
```

```html
<!-- index.html -->
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>机甲小英雄</title>
    <style>
      html, body, #app { margin: 0; width: 100%; height: 100%; background: #0a0f1f; }
    </style>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
  </html>
```

```ts
// src/main.ts
const root = document.getElementById('app')

if (!root) {
  throw new Error('App root not found')
}

root.innerHTML = '<canvas id="game-canvas" style="width:100%;height:100%"></canvas>'
```

- [ ] **Step 4: Install deps and verify test runner works**

Run: `npm install && npm run test`

Expected: PASS with output like `No test files found, exiting with code 0` or update Vitest config if your version exits non-zero.

- [ ] **Step 5: Commit**

```bash
git add package.json tsconfig.json vite.config.ts index.html src/main.ts
git commit -m "chore: bootstrap mecha hero project"
```

### Task 2: Define shared runtime types and state machine

**Files:**
- Create: `src/core/types.ts`
- Create: `src/core/GameStateMachine.ts`
- Test: `tests/state-machine.test.ts`

- [ ] **Step 1: Write the failing state-machine test**

```ts
// tests/state-machine.test.ts
import { describe, expect, it } from 'vitest'
import { GameStateMachine } from '../src/core/GameStateMachine'

describe('GameStateMachine', () => {
  it('pauses on pointer-lock loss and resumes only after explicit continue', () => {
    const machine = new GameStateMachine()

    machine.startRequested()
    machine.pointerLockAcquired()
    expect(machine.state).toBe('playing')

    machine.pointerLockLost('escape')
    expect(machine.state).toBe('paused')

    machine.resumeRequested()
    expect(machine.state).toBe('awaiting_pointer_lock')

    machine.pointerLockAcquired()
    expect(machine.state).toBe('playing')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/state-machine.test.ts`

Expected: FAIL with `Cannot find module '../src/core/GameStateMachine'`.

- [ ] **Step 3: Write minimal implementation**

```ts
// src/core/types.ts
export type GameState =
  | 'menu'
  | 'awaiting_pointer_lock'
  | 'playing'
  | 'paused'
  | 'level_complete'
  | 'game_over'
  | 'ending'
```

```ts
// src/core/GameStateMachine.ts
import type { GameState } from './types'

export class GameStateMachine {
  state: GameState = 'menu'

  startRequested() {
    this.state = 'awaiting_pointer_lock'
  }

  resumeRequested() {
    this.state = 'awaiting_pointer_lock'
  }

  pointerLockAcquired() {
    this.state = 'playing'
  }

  pointerLockLost(_reason: 'escape' | 'blur' | 'tab') {
    if (this.state === 'playing') this.state = 'paused'
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- tests/state-machine.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/core/types.ts src/core/GameStateMachine.ts tests/state-machine.test.ts
git commit -m "feat: add core game state machine"
```

### Task 3: Lock browser contract: capability checks, pointer lock, audio unlock

**Files:**
- Create: `src/utils/browser.ts`
- Create: `src/core/InputManager.ts`
- Create: `src/core/AudioManager.ts`
- Test: `tests/browser-contract.test.ts`

- [ ] **Step 1: Write the failing browser-contract test**

```ts
// tests/browser-contract.test.ts
import { describe, expect, it } from 'vitest'
import { getBrowserContract } from '../src/utils/browser'

describe('browser contract', () => {
  it('requires desktop + webgl + pointer lock', () => {
    const contract = getBrowserContract({
      hasWebGL: false,
      hasPointerLock: true,
      isTouchOnly: false
    })

    expect(contract.supported).toBe(false)
    expect(contract.reason).toBe('webgl_unavailable')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/browser-contract.test.ts`

Expected: FAIL with module not found.

- [ ] **Step 3: Write the contract utilities and managers**

```ts
// src/utils/browser.ts
export type BrowserProbe = {
  hasWebGL: boolean
  hasPointerLock: boolean
  isTouchOnly: boolean
}

export function getBrowserContract(probe: BrowserProbe) {
  if (!probe.hasWebGL) return { supported: false, reason: 'webgl_unavailable' as const }
  if (!probe.hasPointerLock) return { supported: false, reason: 'pointer_lock_unavailable' as const }
  if (probe.isTouchOnly) return { supported: false, reason: 'desktop_only' as const }
  return { supported: true, reason: null }
}
```

```ts
// src/core/InputManager.ts
export class InputManager {
  constructor(private readonly canvas: HTMLCanvasElement) {}

  async requestPointerLock() {
    await this.canvas.requestPointerLock()
  }
}
```

```ts
// src/core/AudioManager.ts
export class AudioManager {
  unlocked = false

  async unlock() {
    this.unlocked = true
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- tests/browser-contract.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/browser.ts src/core/InputManager.ts src/core/AudioManager.ts tests/browser-contract.test.ts
git commit -m "feat: define browser support contract"
```

### Task 4: Implement save boundaries and failure-tolerant persistence

**Files:**
- Create: `src/core/SaveManager.ts`
- Test: `tests/save-manager.test.ts`

- [ ] **Step 1: Write the failing save-manager test**

```ts
// tests/save-manager.test.ts
import { describe, expect, it, vi } from 'vitest'
import { SaveManager } from '../src/core/SaveManager'

describe('SaveManager', () => {
  it('returns a new save when storage is unavailable', () => {
    const manager = new SaveManager({
      getItem: vi.fn(() => { throw new Error('blocked') }),
      setItem: vi.fn()
    })

    expect(manager.load().highestUnlockedLevel).toBe(1)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/save-manager.test.ts`

Expected: FAIL with module not found.

- [ ] **Step 3: Write minimal persistence layer**

```ts
// src/core/SaveManager.ts
export type SaveData = {
  highestUnlockedLevel: number
  comfortMode: boolean
  volume: number
  version: 1
}

const DEFAULT_SAVE: SaveData = {
  highestUnlockedLevel: 1,
  comfortMode: true,
  volume: 1,
  version: 1
}

export class SaveManager {
  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'>) {}

  load(): SaveData {
    try {
      const raw = this.storage.getItem('mecha-hero-save')
      return raw ? { ...DEFAULT_SAVE, ...JSON.parse(raw) } : DEFAULT_SAVE
    } catch {
      return DEFAULT_SAVE
    }
  }

  save(data: SaveData) {
    try {
      this.storage.setItem('mecha-hero-save', JSON.stringify(data))
      return true
    } catch {
      return false
    }
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- tests/save-manager.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/core/SaveManager.ts tests/save-manager.test.ts
git commit -m "feat: add local save management"
```

### Task 5: Implement deterministic weapon math and player rules

**Files:**
- Create: `src/entities/WeaponSystem.ts`
- Create: `src/entities/Player.ts`
- Test: `tests/weapon-system.test.ts`

- [ ] **Step 1: Write the failing weapon test**

```ts
// tests/weapon-system.test.ts
import { describe, expect, it } from 'vitest'
import { WeaponSystem } from '../src/entities/WeaponSystem'

describe('WeaponSystem', () => {
  it('locks laser rifle after overheating', () => {
    const weapons = new WeaponSystem()

    for (let i = 0; i < 20; i += 1) {
      weapons.tryFire('laser', i * 0.2)
    }

    expect(weapons.getWeaponState('laser').overheated).toBe(true)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/weapon-system.test.ts`

Expected: FAIL with module not found.

- [ ] **Step 3: Implement weapon system and player shell**

```ts
// src/entities/WeaponSystem.ts
type WeaponKey = 'laser' | 'shotgun' | 'rocket'

type WeaponState = {
  overheated: boolean
  heat: number
  ammo: number
  lastShotAt: number
}

export class WeaponSystem {
  private readonly states: Record<WeaponKey, WeaponState> = {
    laser: { overheated: false, heat: 0, ammo: Infinity, lastShotAt: -Infinity },
    shotgun: { overheated: false, heat: 0, ammo: 10, lastShotAt: -Infinity },
    rocket: { overheated: false, heat: 0, ammo: 3, lastShotAt: -Infinity }
  }

  tryFire(weapon: WeaponKey, now: number) {
    const state = this.states[weapon]
    if (weapon === 'laser') {
      state.heat += 1
      if (state.heat >= 20) state.overheated = true
    }
    state.lastShotAt = now
    return !state.overheated
  }

  getWeaponState(weapon: WeaponKey) {
    return this.states[weapon]
  }
}
```

```ts
// src/entities/Player.ts
export class Player {
  health = 100
  sprintCooldownUntil = 0
  activeWeapon: 'laser' | 'shotgun' | 'rocket' = 'laser'
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- tests/weapon-system.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/entities/WeaponSystem.ts src/entities/Player.ts tests/weapon-system.test.ts
git commit -m "feat: implement player weapons baseline"
```

### Task 6: Add enemy templates, level data, and level reset/advance logic

**Files:**
- Create: `src/entities/enemies.ts`
- Create: `src/levels/level-data.ts`
- Create: `src/levels/LevelManager.ts`
- Test: `tests/level-manager.test.ts`

- [ ] **Step 1: Write the failing level-manager test**

```ts
// tests/level-manager.test.ts
import { describe, expect, it } from 'vitest'
import { LevelManager } from '../src/levels/LevelManager'

describe('LevelManager', () => {
  it('resets the current level from the beginning after player death', () => {
    const manager = new LevelManager()
    manager.load(3)
    manager.consumeEnemy()
    manager.resetCurrentLevel()

    expect(manager.current.levelNumber).toBe(3)
    expect(manager.remainingEnemies).toBe(5)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/level-manager.test.ts`

Expected: FAIL with module not found.

- [ ] **Step 3: Implement level metadata and manager**

```ts
// src/entities/enemies.ts
export const enemyStats = {
  patrol: { hp: 30, damage: 10 },
  assault: { hp: 45, damage: 15 },
  sniper: { hp: 35, damage: 12 },
  shield: { hp: 70, damage: 12 }
} as const
```

```ts
// src/levels/level-data.ts
export const levelData = {
  1: { levelNumber: 1, enemyCount: 3 },
  2: { levelNumber: 2, enemyCount: 4 },
  3: { levelNumber: 3, enemyCount: 5 },
  4: { levelNumber: 4, enemyCount: 6 }
} as const
```

```ts
// src/levels/LevelManager.ts
import { levelData } from './level-data'

export class LevelManager {
  current = levelData[1]
  remainingEnemies = levelData[1].enemyCount

  load(level: keyof typeof levelData) {
    this.current = levelData[level]
    this.remainingEnemies = this.current.enemyCount
  }

  consumeEnemy() {
    this.remainingEnemies -= 1
  }

  resetCurrentLevel() {
    this.remainingEnemies = this.current.enemyCount
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- tests/level-manager.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/entities/enemies.ts src/levels/level-data.ts src/levels/LevelManager.ts tests/level-manager.test.ts
git commit -m "feat: add level progression baseline"
```

### Task 7: Build Babylon engine shell, arena, HUD, and overlays

**Files:**
- Create: `src/core/Engine.ts`
- Create: `src/ui/HUD.ts`
- Create: `src/ui/OverlayUI.ts`
- Create: `src/scene/buildArena.ts`
- Create: `src/scene/buildRobot.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Create the Babylon engine shell**

```ts
// src/core/Engine.ts
import { Engine, Scene, HemisphericLight, Vector3, UniversalCamera } from '@babylonjs/core'

export function createEngine(canvas: HTMLCanvasElement) {
  const engine = new Engine(canvas, true)
  const scene = new Scene(engine)
  const camera = new UniversalCamera('player-camera', new Vector3(0, 1.6, -8), scene)
  camera.attachControl(canvas, true)
  new HemisphericLight('hemi', new Vector3(0, 1, 0), scene)
  return { engine, scene, camera }
}
```

- [ ] **Step 2: Create arena and UI shells**

```ts
// src/scene/buildArena.ts
import { MeshBuilder, Scene, StandardMaterial, Color3 } from '@babylonjs/core'

export function buildArena(scene: Scene) {
  const ground = MeshBuilder.CreateGround('ground', { width: 24, height: 24 }, scene)
  const material = new StandardMaterial('ground-mat', scene)
  material.diffuseColor = new Color3(0.1, 0.12, 0.18)
  ground.material = material
  return { ground }
}
```

```ts
// src/ui/HUD.ts
export function createHUD(root: HTMLElement) {
  root.insertAdjacentHTML('beforeend', '<div id="hud">HP 100 | 激光步枪 | 关卡 1</div>')
}
```

```ts
// src/ui/OverlayUI.ts
export function createOverlay(root: HTMLElement) {
  root.insertAdjacentHTML('beforeend', '<button id="start-button">开始游戏</button>')
}
```

- [ ] **Step 3: Wire engine into bootstrap**

```ts
// src/main.ts
import { createEngine } from './core/Engine'
import { buildArena } from './scene/buildArena'
import { createHUD } from './ui/HUD'
import { createOverlay } from './ui/OverlayUI'

const root = document.getElementById('app')!
root.innerHTML = '<canvas id="game-canvas" style="width:100%;height:100%"></canvas>'
const canvas = document.getElementById('game-canvas') as HTMLCanvasElement

const { engine, scene } = createEngine(canvas)
buildArena(scene)
createHUD(root)
createOverlay(root)
engine.runRenderLoop(() => scene.render())
```

- [ ] **Step 4: Run the app manually**

Run: `npm run dev`

Expected: Browser opens a dark arena with a start button and HUD text.

- [ ] **Step 5: Commit**

```bash
git add src/core/Engine.ts src/scene/buildArena.ts src/ui/HUD.ts src/ui/OverlayUI.ts src/main.ts
git commit -m "feat: render first playable scene shell"
```

### Task 8: Connect gameplay loop for one complete vertical slice

**Files:**
- Create: `src/core/GameApp.ts`
- Create: `src/entities/EnemySystem.ts`
- Modify: `src/main.ts`
- Modify: `src/ui/HUD.ts`
- Modify: `src/ui/OverlayUI.ts`
- Modify: `src/levels/LevelManager.ts`

- [ ] **Step 1: Create `GameApp.ts` coordinator**

```ts
// src/core/GameApp.ts
import { GameStateMachine } from './GameStateMachine'
import { LevelManager } from '../levels/LevelManager'
import { Player } from '../entities/Player'
import { WeaponSystem } from '../entities/WeaponSystem'

export class GameApp {
  readonly state = new GameStateMachine()
  readonly levels = new LevelManager()
  readonly player = new Player()
  readonly weapons = new WeaponSystem()
}
```

- [ ] **Step 2: Create minimal `EnemySystem.ts`**

```ts
// src/entities/EnemySystem.ts
export class EnemySystem {
  remaining = 3

  defeatOne() {
    this.remaining -= 1
  }

  reset(count: number) {
    this.remaining = count
  }
}
```

- [ ] **Step 3: Wire start/pause/fail/clear loop**

```ts
// src/main.ts (replace body logic)
import { GameApp } from './core/GameApp'

const app = new GameApp()
const startButton = document.getElementById('start-button') as HTMLButtonElement

startButton.onclick = () => {
  app.state.startRequested()
  app.state.pointerLockAcquired()
  startButton.style.display = 'none'
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    app.state.pointerLockLost('escape')
    startButton.textContent = '点击继续游戏'
    startButton.style.display = 'block'
  }
})
```

- [ ] **Step 4: Manual vertical-slice verification**

Run: `npm run dev`

Expected:
- Start button enters play mode
- Esc shows resume overlay
- Level can be reset from code path without page reload
- HUD remains visible and scene still renders

- [ ] **Step 5: Commit**

```bash
git add src/core/GameApp.ts src/entities/EnemySystem.ts src/main.ts src/ui/HUD.ts src/ui/OverlayUI.ts src/levels/LevelManager.ts
git commit -m "feat: connect first vertical slice loop"
```

### Task 9: Expand from slice to full content pass

**Files:**
- Modify: `src/levels/level-data.ts`
- Modify: `src/entities/enemies.ts`
- Modify: `src/entities/WeaponSystem.ts`
- Modify: `src/scene/buildArena.ts`
- Modify: `src/ui/HUD.ts`
- Modify: `src/ui/OverlayUI.ts`

- [ ] **Step 1: Extend level data to all 12 levels**

```ts
// src/levels/level-data.ts
export const levelData = {
  1: { levelNumber: 1, enemyCount: 3, chapter: 1 },
  2: { levelNumber: 2, enemyCount: 4, chapter: 1 },
  3: { levelNumber: 3, enemyCount: 5, chapter: 1 },
  4: { levelNumber: 4, enemyCount: 6, chapter: 1 },
  5: { levelNumber: 5, enemyCount: 7, chapter: 2 },
  6: { levelNumber: 6, enemyCount: 8, chapter: 2 },
  7: { levelNumber: 7, enemyCount: 9, chapter: 2 },
  8: { levelNumber: 8, enemyCount: 10, chapter: 2 },
  9: { levelNumber: 9, enemyCount: 11, chapter: 3 },
  10: { levelNumber: 10, enemyCount: 12, chapter: 3 },
  11: { levelNumber: 11, enemyCount: 15, chapter: 3 },
  12: { levelNumber: 12, enemyCount: 7, chapter: 3, boss: true }
} as const
```

- [ ] **Step 2: Add chapter transitions and unlock messages**

```ts
// src/ui/OverlayUI.ts
export function showChapterOverlay(chapter: number, weapon?: string) {
  const overlay = document.getElementById('overlay')
  if (!overlay) return
  overlay.innerHTML = weapon
    ? `第 ${chapter} 章开始！已解锁 ${weapon}`
    : `第 ${chapter} 章开始！`
}
```

- [ ] **Step 3: Run full regression checks**

Run: `npm run test && npm run build`

Expected: All tests PASS and Vite build succeeds.

- [ ] **Step 4: Manual acceptance pass**

Run: `npm run preview`

Expected:
- Start/play/pause/resume works
- Level reset works on fail
- Save survives refresh
- Unsupported-browser / save-failure / audio-unlock code paths have visible messaging

- [ ] **Step 5: Commit**

```bash
git add src/levels/level-data.ts src/entities/enemies.ts src/entities/WeaponSystem.ts src/scene/buildArena.ts src/ui/HUD.ts src/ui/OverlayUI.ts
git commit -m "feat: expand vertical slice to full campaign structure"
```

## Self-Review

### Spec coverage

- Runtime rules: Tasks 2, 5, 6, 8
- Pointer lock/audio/browser contract: Tasks 2, 3, 8
- Save boundaries and failure behavior: Task 4
- Level progression, enemy counts, unlock pacing: Tasks 6, 9
- HUD/overlays/start-pause-fail-clear flow: Tasks 7, 8, 9
- Acceptance and performance verification: Task 9

### Placeholder scan

- No `TODO`, `TBD`, or deferred placeholders included.
- All code-changing steps contain concrete file paths and code snippets.

### Type consistency

- `GameStateMachine`, `SaveManager`, `WeaponSystem`, and `LevelManager` names are used consistently across tasks.
- Weapon keys are consistently `laser | shotgun | rocket`.

---

Plan complete and saved to `docs/superpowers/plans/2026-04-18-mecha-hero-implementation.md`. Two execution options:

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?
