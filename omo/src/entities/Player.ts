import type { WeaponKey } from './WeaponSystem'

export class Player {
  readonly maxHealth = 100
  health = this.maxHealth
  sprintCooldownUntil = 0
  activeWeapon: WeaponKey = 'laser'
  readonly unlockedWeapons: WeaponKey[] = ['laser']

  reset() {
    this.health = this.maxHealth
    this.activeWeapon = 'laser'
  }

  unlockWeapon(weapon: WeaponKey) {
    if (!this.unlockedWeapons.includes(weapon)) {
      this.unlockedWeapons.push(weapon)
    }
  }

  hasWeapon(weapon: WeaponKey) {
    return this.unlockedWeapons.includes(weapon)
  }

  applyDamage(amount: number) {
    this.health = Math.max(0, this.health - Math.max(0, amount))
    return this.health === 0
  }
}
