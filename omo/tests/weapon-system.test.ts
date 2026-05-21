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

  it('recovers laser heat after enough cooldown time', () => {
    const weapons = new WeaponSystem()

    for (let i = 0; i < 20; i += 1) {
      weapons.tryFire('laser', i * 0.2)
    }

    weapons.update(5)

    expect(weapons.getWeaponState('laser').overheated).toBe(false)
    expect(weapons.getWeaponState('laser').heat).toBe(0)
  })
})
