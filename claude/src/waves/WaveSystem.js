import { defaultWaves, validateWaves } from './defaultWaves.js';
import {
  WAVE_REST_SECONDS,
  WAVE_START_CUE_LEAD_MS,
} from '../config/constants.js';

const PHASE = { IDLE: 0, CUE: 1, SPAWNING: 2, ACTIVE: 3, REST: 4, VICTORY: 5, DEFEAT: 6 };

export class WaveSystem {
  constructor(arena, overrides = null) {
    this.arena = arena;
    this.waves = overrides || defaultWaves;
    if (overrides) validateWaves(this.waves);
    this.phase = PHASE.IDLE;
    this.waveIndex = 0;
    this.enemiesSpawned = 0;
    this.enemiesKilled = 0;
    this.spawnTimer = 0;
    this.restTimer = 0;
    this.cueTimer = 0;
    this.resolved = false;
    this.onEvent = null;
  }

  startRound() {
    this.phase = PHASE.CUE;
    this.waveIndex = 0;
    this.enemiesSpawned = 0;
    this.enemiesKilled = 0;
    this.resolved = false;
    this.cueTimer = WAVE_START_CUE_LEAD_MS / 1000;
    this.onEvent?.({ type: 'round-start' });
  }

  update(dt, player, enemies) {
    if (this.resolved || this.phase === PHASE.IDLE) return;

    // Check defeat
    if (!player.isAlive && !this.resolved) {
      this.phase = PHASE.DEFEAT;
      this.resolved = true;
      this.onEvent?.({ type: 'defeat' });
      return;
    }

    const wave = this.waves[this.waveIndex];

    if (this.phase === PHASE.CUE) {
      this.cueTimer -= dt;
      if (this.cueTimer <= 0) {
        this.phase = PHASE.SPAWNING;
        this.spawnTimer = 0;
        this.onEvent?.({ type: 'wave-start', wave: wave.wave });
      }
      return;
    }

    if (this.phase === PHASE.SPAWNING) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.enemiesSpawned < wave.enemyCount) {
        this.spawnTimer = wave.spawnInterval;
        const spawnName = wave.spawnPoints[this.enemiesSpawned % wave.spawnPoints.length];
        const spawnPos = this.arena.getSpawn(spawnName);
        this.onEvent?.({ type: 'spawn-request', spawnPos, waveConfig: wave });
        this.enemiesSpawned++;
      }
      if (this.enemiesSpawned >= wave.enemyCount) {
        this.phase = PHASE.ACTIVE;
      }
      return;
    }

    if (this.phase === PHASE.ACTIVE) {
      const aliveInWave = enemies.filter(e => e.isAlive).length;
      if (aliveInWave === 0 && this.enemiesSpawned >= wave.enemyCount) {
        if (this.waveIndex >= this.waves.length - 1) {
          this.phase = PHASE.VICTORY;
          this.resolved = true;
          this.onEvent?.({ type: 'victory' });
        } else {
          this.phase = PHASE.REST;
          this.restTimer = WAVE_REST_SECONDS;
          this.onEvent?.({ type: 'wave-clear', wave: wave.wave });
        }
      }
      return;
    }

    if (this.phase === PHASE.REST) {
      this.restTimer -= dt;
      if (this.restTimer <= 0) {
        this.waveIndex++;
        this.enemiesSpawned = 0;
        this.phase = PHASE.CUE;
        this.cueTimer = WAVE_START_CUE_LEAD_MS / 1000;
      }
    }
  }

  getCurrentWave() {
    return this.waves[this.waveIndex]?.wave ?? 0;
  }

  getEnemiesRemaining() {
    const wave = this.waves[this.waveIndex];
    if (!wave) return 0;
    return Math.max(0, wave.enemyCount - this.enemiesSpawned);
  }

  getRestSeconds() {
    return Math.max(0, this.restTimer);
  }

  jumpToWave(waveNumber) {
    if (waveNumber < 1 || waveNumber > this.waves.length) return;
    this.waveIndex = waveNumber - 1;
    this.enemiesSpawned = 0;
    this.enemiesKilled = 0;
    this.resolved = false;
    this.phase = PHASE.CUE;
    this.cueTimer = 0.5;
  }
}
