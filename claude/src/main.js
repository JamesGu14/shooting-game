import * as THREE from 'three';
import { IS_DEV } from './config/constants.js';
import { Arena } from './arena/Arena.js';
import { Player } from './player/Player.js';
import { InputManager } from './input/InputManager.js';
import { CombatSystem } from './combat/CombatSystem.js';
import { Enemy } from './enemy/Enemy.js';
import { WaveSystem } from './waves/WaveSystem.js';
import { defaultWaves } from './waves/defaultWaves.js';
import { Scoring } from './hud/Scoring.js';
import { AudioSystem } from './audio/AudioSystem.js';
import { VFXSystem } from './vfx/VFXSystem.js';
import { HUD } from './hud/HUD.js';
import { MenuSystem } from './menus/MenuSystem.js';

const canvas = document.getElementById('game-canvas');
const hudLayer = document.getElementById('hud-layer');
const uiLayer = document.getElementById('ui-layer');

// WebGL detection with fallback message
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  showFatalError('This game requires WebGL. Please try a modern browser (Chrome, Firefox, Safari, Edge).');
  throw err;
}

function applyPixelRatio() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}
applyPixelRatio();

function showFatalError(message) {
  uiLayer.innerHTML = '';
  const box = document.createElement('div');
  box.style.cssText = 'background:#111;color:#fff;padding:24px 32px;border-radius:8px;max-width:480px;text-align:center;font-size:18px;line-height:1.5;';
  box.textContent = message;
  uiLayer.appendChild(box);
  uiLayer.style.pointerEvents = 'auto';
}

// Scene
const scene = new THREE.Scene();

// Systems
const arena = new Arena(scene);
const input = new InputManager(canvas);
const audio = new AudioSystem();
const menus = new MenuSystem(uiLayer);
const hud = new HUD(hudLayer);
const scoring = new Scoring();

let player = null;
let combat = null;
let waveSystem = null;
let vfx = null;
let enemies = [];
let isPaused = true;
let inRound = false;
let gameState = 'menu'; // menu | playing | paused | result
let lockLossTimer = 0;
let menuNeedsRender = true;

// Persistent menu-background camera
const menuCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
menuCamera.position.set(0, 8, 25);
menuCamera.lookAt(0, 0, 0);

// Parse dev params
const urlParams = new URLSearchParams(window.location.search);
const devMode = IS_DEV || urlParams.has('dev');
const startWaveRaw = urlParams.get('wave');
const startWaveOverride = startWaveRaw != null ? parseInt(startWaveRaw, 10) : NaN;
if (startWaveRaw != null && (isNaN(startWaveOverride) || startWaveOverride < 1 || startWaveOverride > 10)) {
  console.warn(`[main] Ignoring invalid ?wave=${startWaveRaw}`);
}
const noAimAssist = urlParams.has('noaim');

document.addEventListener('keydown', (e) => {
  if (!devMode) return;
  if (e.key >= '1' && e.key <= '9' && e.ctrlKey) {
    const target = parseInt(e.key, 10);
    if (waveSystem && inRound) {
      disposeEnemies();
      vfx?.clear();
      combat.setEnemies(enemies);
      waveSystem.jumpToWave(target);
    }
  }
});

function disposeEnemies() {
  for (const e of enemies) e.removeFromScene();
  enemies = [];
}

function teardownRound() {
  inRound = false;
  disposeEnemies();
  if (vfx) {
    vfx.dispose();
    vfx = null;
  }
  if (player) {
    player.dispose();
    player = null;
  }
  combat = null;
  waveSystem = null;
}

function initRound() {
  // Tear down anything from a previous round.
  teardownRound();

  player = new Player(scene, arena);
  player.name = menus.playerName;
  player.onDamaged = () => {
    audio.play('hurt');
    vfx?.triggerDamageVignette();
  };
  combat = new CombatSystem(scene, arena);
  combat.aimAssistEnabled = !noAimAssist;
  combat.setEnemies(enemies);
  combat.onHit = onHit;
  combat.onMiss = onMiss;
  combat.onShoot = (origin, dir) => {
    audio.play('shoot');
    vfx.spawnMuzzleFlash(origin, dir);
    vfx.triggerRecoil();
    vfx.spawnBulletTrail(origin, dir);
  };

  vfx = new VFXSystem(scene, player.camera, hudLayer);

  waveSystem = new WaveSystem(arena, defaultWaves);
  if (!isNaN(startWaveOverride) && startWaveOverride >= 1 && startWaveOverride <= 10) {
    waveSystem.waveIndex = startWaveOverride - 1;
  }
  waveSystem.onEvent = onWaveEvent;

  scoring.reset();
  waveSystem.startRound();
  inRound = true;
  isPaused = false;
  gameState = 'playing';
  menus.hide();
  hud.showAll();
  input.requestPointerLock();
}

function onHit(ev) {
  audio.play('hit');
  vfx.spawnHitParticles(ev.point, ev.normal, ev.type === 'head' ? 0xffdd00 : 0xffaa00);
  vfx.spawnDamageNumber(ev.point, ev.damage, ev.type === 'head');
  hud.flashHitmarker(ev.type === 'head');
  if (!ev.enemy.isAlive) {
    audio.play('enemy-death');
    player.restoreHeart();
    vfx.triggerHitStop(ev.type === 'head' ? 0.06 : 0.035);
    const result = scoring.onKill();
    if (result.tier) {
      audio.play(`combo-${result.tier.toLowerCase()}`);
      if (result.tier === 'RAMPAGE') vfx.triggerRampageFlash();
    }
  }
}

function onMiss(_ev) {
  // Silent miss; cover-blocked hits also land here.
}

function onWaveEvent(ev) {
  if (ev.type === 'wave-start') {
    audio.play('wave-start');
  }
  if (ev.type === 'spawn-request') {
    const enemy = new Enemy(scene, ev.spawnPos, ev.waveConfig);
    enemy.onDisassemble = (pos, dir) => vfx?.spawnDisassembly(pos, dir);
    enemies.push(enemy);
  }
  if (ev.type === 'victory') {
    audio.play('victory');
    endRound(true);
  }
  if (ev.type === 'defeat') {
    audio.play('defeat');
    endRound(false);
  }
}

function endRound(isVictory) {
  inRound = false;
  isPaused = true;
  gameState = 'result';
  document.exitPointerLock?.();
  const result = scoring.endRound();
  menus.showResult(scoring.score, result.highScore, isVictory);
  hud.hideAll();
}

// Menu actions
menus.onAction = (action) => {
  if (action === 'start' || action === 'again') {
    audio.unlock();
    initRound();
  }
  if (action === 'resume') {
    isPaused = false;
    gameState = 'playing';
    menus.hide();
    input.requestPointerLock();
  }
  if (action === 'quit' || action === 'menu') {
    isPaused = true;
    gameState = 'menu';
    teardownRound();
    menus.showScreen(1);
    document.exitPointerLock?.();
    hud.hideAll();
  }
};

// Pointer-lock failure handling
input.onPointerLockError = () => {
  if (gameState === 'playing') {
    isPaused = true;
    gameState = 'paused';
    menus.showPause();
  }
};

// Click to lock / unlock audio
canvas.addEventListener('click', () => {
  if (gameState === 'playing' && !input.pointerLocked) {
    input.requestPointerLock();
  }
  audio.unlock();
});

// Resize: keep pixel ratio fresh for moved-monitor / DPR-change cases.
window.addEventListener('resize', () => {
  if (player) {
    player.camera.aspect = window.innerWidth / window.innerHeight;
    player.camera.updateProjectionMatrix();
  }
  menuCamera.aspect = window.innerWidth / window.innerHeight;
  menuCamera.updateProjectionMatrix();
  applyPixelRatio();
  menuNeedsRender = true;
});

// Pause when the tab is hidden.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && gameState === 'playing') {
    isPaused = true;
    gameState = 'paused';
    menus.showPause();
  }
});

// Dev overlay
const devOverlay = document.createElement('div');
devOverlay.style.cssText = 'position:absolute;top:8px;left:8px;color:#0f0;font-family:monospace;font-size:12px;pointer-events:none;z-index:100;';
devOverlay.style.display = devMode ? 'block' : 'none';
document.body.appendChild(devOverlay);

// Game loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  try {
    step();
  } catch (err) {
    console.error('[gameloop] crashed:', err);
  }
}

function step() {
  const dt = Math.min(clock.getDelta(), 0.05);

  // Pause toggle
  if (input.consumePausePressed() && gameState === 'playing') {
    isPaused = true;
    gameState = 'paused';
    menus.showPause();
    document.exitPointerLock?.();
  }

  // Auto-pause on pointer lock loss (grace window)
  if (gameState === 'playing' && !input.pointerLocked && document.visibilityState !== 'hidden') {
    lockLossTimer += dt;
    if (lockLossTimer > 0.3) {
      isPaused = true;
      gameState = 'paused';
      menus.showPause();
    }
  } else {
    lockLossTimer = 0;
  }

  if (inRound && player) {
    const recoil = vfx ? vfx.recoilPitch : 0;
    player.update(dt, input, isPaused, recoil);

    if (!isPaused) {
      // VFX update first; if hit-stop is active it zeroes its effective dt and
      // we forward dt=0 to gameplay systems for that frame.
      vfx.update(dt);
      const gameDt = vfx.hitStopTimer > 0 ? 0 : dt;

      combat.update(gameDt, player, input);
      waveSystem.update(gameDt, player, enemies);
      scoring.update(gameDt);

      if (gameDt > 0) {
        for (const e of enemies) {
          e.update(gameDt, player, enemies, arena);
        }
      }

      // Clean up dead enemies — single owner (main loop) drives disposal.
      for (let i = enemies.length - 1; i >= 0; i--) {
        if (!enemies[i].isAlive && enemies[i].despawnTimer <= 0 && !enemies[i].disposed) {
          enemies[i].removeFromScene();
          enemies.splice(i, 1);
        }
      }
    }

    // Skip render if menu is fullscreen and not in a playing/paused (we still
    // want to see the world behind the pause overlay).
    renderer.render(scene, player.camera);

    // HUD
    hud.update({
      player,
      waveSystem,
      scoring: scoring.getState(),
      enemies,
      vignette: vfx ? Math.min(1, vfx.vignetteTimer * 3) : 0,
      dt,
    });

    if (devMode) {
      devOverlay.textContent =
        `FPS: ${Math.round(1 / Math.max(dt, 1e-3))} | ` +
        `Wave: ${waveSystem.getCurrentWave()} | ` +
        `Enemies: ${enemies.filter((e) => e.isAlive).length} | ` +
        `Score: ${scoring.score}`;
    }
  } else {
    // Menu/result overlay covers the canvas. Render only when something might
    // have changed (state transitions reset the flag) to save GPU work.
    if (menuNeedsRender) {
      renderer.render(scene, menuCamera);
      menuNeedsRender = false;
    }
  }
}

// Hide HUD until a round starts
hud.hideAll();

// Preload audio
audio.preload();

animate();
console.log('Robot Wave Shooter initialized');
