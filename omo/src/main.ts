import { CombatLoop } from './core/CombatLoop'
import { createEngine } from './core/Engine'
import { GameApp } from './core/GameApp'
import { InputManager } from './core/InputManager'
import { buildArena } from './scene/buildArena'
import { BulletTrail } from './scene/BulletTrail'
import { MuzzleFlash } from './scene/MuzzleFlash'
import { WeaponViewModel } from './scene/WeaponViewModel'
import { StoryManager } from './story/StoryManager'
import { createHUD } from './ui/HUD'
import { createMiniMap, type MiniMapHandle } from './ui/MiniMap'
import { createOverlay } from './ui/OverlayUI'

const root = document.getElementById('app')!

if (!root) {
  throw new Error('App root not found')
}

root.innerHTML = '<canvas id="game-canvas" style="width:100%;height:100%;display:block"></canvas>'

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement
const { engine, scene, camera } = createEngine(canvas)
const app = new GameApp()
const input = new InputManager(canvas)
input.bindCamera(camera)

const storyManager = new StoryManager()

let arena = buildArena(scene, 1)
const hud = createHUD(root)
const overlay = createOverlay(root)
const bulletTrail = new BulletTrail(scene)
const muzzleFlash = new MuzzleFlash(scene)
const weaponView = new WeaponViewModel(scene, camera)

let miniMap: MiniMapHandle | null = null

const WEAPON_NAMES: Record<string, string> = {
  laser: '激光步枪',
  shotgun: '霰弹枪',
  rocket: '火箭筒'
}

const WEAPON_UNLOCK_LEVELS: Record<number, 'shotgun' | 'rocket'> = {
  5: 'shotgun',
  9: 'rocket'
}

const combatLoop = new CombatLoop({
  scene,
  camera,
  input,
  app,
  bulletTrail,
  muzzleFlash,
  onLevelCleared: hasNextLevel => {
    if (!hasNextLevel) {
      overlay.showEnding()
      return
    }

    const nextLevel = app.levels.peekNextLevel()
    const nextUnlock = nextLevel ? WEAPON_NAMES[WEAPON_UNLOCK_LEVELS[nextLevel.levelNumber] ?? ''] : undefined
    const levelLabel = nextLevel
      ? nextUnlock
        ? `第 ${nextLevel.levelNumber} 关准备完成 · 即将解锁 ${nextUnlock}`
        : `第 ${nextLevel.levelNumber} 关准备完成`
      : '下一关准备完成'
    overlay.showLevelComplete(levelLabel)
  },
  onPlayerDied: () => {
    overlay.showGameOver()
  }
})

function syncHud() {
  const { levelNumber, chapter } = app.levels.current
  const weapon = app.player.activeWeapon

  hud.setChapter(chapter)
  hud.setLevel(levelNumber)
  hud.setEnemyCount(app.enemies.remaining)
  hud.setHealth(app.player.health)
  hud.setWeapon(WEAPON_NAMES[weapon] ?? weapon)
  weaponView.setWeapon(weapon)

  const ws = app.weapons.getWeaponState(weapon)
  if (weapon === 'laser') {
    const heatPercent = ws.heat
    hud.setAmmoText(ws.overheated ? '过热!' : '')
    hud.setHeatPercent(heatPercent)
  } else {
    hud.setAmmoText(`弹药: ${ws.ammo}`)
    hud.setHeatPercent(0)
  }
}

function rebuildArena(chapter: number) {
  for (const mesh of arena.obstacles) mesh.dispose()
  for (const wall of arena.walls) wall.dispose()
  arena.ground.dispose()
  arena = buildArena(scene, chapter)
}

function syncLevelScene() {
  combatLoop.syncLevelScene()
  syncHud()
}

function showStoryAndStart() {
  const story = storyManager.getStory(app.levels.current.levelNumber)
  if (story) {
    overlay.showStory(story.title, story.description)
  } else {
    overlay.showStart()
  }
}

syncHud()
showStoryAndStart()

overlay.onPrimaryAction(() => {
  if (app.state.state === 'menu') {
    app.start()

    const chapter = app.levels.current.chapter
    if (chapter !== 1) {
      rebuildArena(chapter)
    }

    syncLevelScene()
    createMiniMapIfNeeded()
    void input.requestPointerLock()
    return
  }

  if (app.state.state === 'paused') {
    app.resume()
    void input.requestPointerLock()
    return
  }

  if (app.state.state === 'level_complete') {
    const prevChapter = app.levels.current.chapter
    const { advanced } = app.advanceToNextLevel()
    if (!advanced) {
      overlay.showEnding()
      return
    }

    const newChapter = app.levels.current.chapter
    if (newChapter !== prevChapter) {
      rebuildArena(newChapter)
    }

    const nextLevel = app.levels.current.levelNumber
    const unlockWeapon = WEAPON_UNLOCK_LEVELS[nextLevel]
    if (unlockWeapon) {
      app.player.unlockWeapon(unlockWeapon)
    }

    syncLevelScene()
    createMiniMapIfNeeded()
    void input.requestPointerLock()
    return
  }

  if (app.state.state === 'game_over') {
    app.restartLevel()
    syncLevelScene()
    void input.requestPointerLock()
    return
  }

  if (app.state.state === 'ending') {
    app.levels.load(1)
    app.restartLevel()
    app.returnToMenu()
    rebuildArena(1)
    syncLevelScene()
    if (miniMap) {
      miniMap.dispose()
      miniMap = null
    }
    showStoryAndStart()
  }
})

function createMiniMapIfNeeded() {
  if (miniMap) miniMap.dispose()
  miniMap = createMiniMap(root, arena.arenaSize)
}

document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === canvas) {
    app.pointerLockAcquired()
    overlay.hide()
    return
  }

  if (app.state.state === 'playing') {
    app.pauseFromPointerLockLoss('escape')
    overlay.showResume()
  }
})

engine.runRenderLoop(() => {
  combatLoop.update(Math.min(engine.getDeltaTime() / 1000, 0.05), performance.now() / 1000)
  syncHud()

  if (miniMap && app.state.state === 'playing') {
    miniMap.update(
      camera.position.x,
      camera.position.z,
      camera.rotation.y,
      app.enemies.getPositions(),
      arena.obstacleData
    )
  }

  scene.render()
})

window.addEventListener('resize', () => {
  engine.resize()
})
