export type WeaponKey = 'laser' | 'shotgun' | 'rocket'

export type WeaponState = {
  overheated: boolean
  heat: number
  ammo: number
  lastShotAt: number
}

type WeaponConfig = {
  ammo: number
  cooldownSeconds: number
  damage: number
  heatPerShot: number
  maxHeat: number
  recoverHeat: number
  cooldownPerSecond: number
}

export class WeaponSystem {
  private readonly configs: Record<WeaponKey, WeaponConfig> = {
    laser: {
      ammo: Infinity,
      cooldownSeconds: 0.12,
      damage: 15,
      heatPerShot: 6,
      maxHeat: 100,
      recoverHeat: 35,
      cooldownPerSecond: 20
    },
    shotgun: {
      ammo: 10,
      cooldownSeconds: 0.8,
      damage: 40,
      heatPerShot: 0,
      maxHeat: 0,
      recoverHeat: 0,
      cooldownPerSecond: 0
    },
    rocket: {
      ammo: 3,
      cooldownSeconds: 1.2,
      damage: 80,
      heatPerShot: 0,
      maxHeat: 0,
      recoverHeat: 0,
      cooldownPerSecond: 0
    }
  }

  private readonly states: Record<WeaponKey, WeaponState> = {
    laser: { overheated: false, heat: 0, ammo: Infinity, lastShotAt: -Infinity },
    shotgun: { overheated: false, heat: 0, ammo: 10, lastShotAt: -Infinity },
    rocket: { overheated: false, heat: 0, ammo: 3, lastShotAt: -Infinity }
  }

  reset() {
    for (const weapon of Object.keys(this.states) as WeaponKey[]) {
      const state = this.states[weapon]
      const config = this.configs[weapon]
      state.overheated = false
      state.heat = 0
      state.ammo = config.ammo
      state.lastShotAt = -Infinity
    }
  }

  update(deltaSeconds: number) {
    const laser = this.states.laser
    const config = this.configs.laser

    laser.heat = Math.max(0, laser.heat - config.cooldownPerSecond * Math.max(0, deltaSeconds))

    if (laser.overheated && laser.heat <= config.recoverHeat) {
      laser.overheated = false
    }
  }

  tryFire(weapon: WeaponKey, now: number): boolean {
    const state = this.states[weapon]
    const config = this.configs[weapon]

    if (state.overheated) return false
    if (state.ammo <= 0) return false
    if (now - state.lastShotAt < config.cooldownSeconds) return false

    state.lastShotAt = now

    if (Number.isFinite(state.ammo)) {
      state.ammo -= 1
    }

    if (weapon === 'laser') {
      state.heat = Math.min(config.maxHeat, state.heat + config.heatPerShot)
      if (state.heat >= config.maxHeat) {
        state.overheated = true
      }
    }

    return true
  }

  getDamage(weapon: WeaponKey) {
    return this.configs[weapon].damage
  }

  getWeaponState(weapon: WeaponKey): WeaponState {
    return this.states[weapon]
  }
}
