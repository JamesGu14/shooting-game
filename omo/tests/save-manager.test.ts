import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_SAVE, SaveManager } from '../src/core/SaveManager'

describe('SaveManager', () => {
  it('returns a new save when storage is unavailable', () => {
    const manager = new SaveManager({
      getItem: vi.fn(() => {
        throw new Error('blocked')
      }),
      setItem: vi.fn()
    })

    const save = manager.load()

    expect(save.highestUnlockedLevel).toBe(1)
    expect(save).toEqual(DEFAULT_SAVE)
    expect(save).not.toBe(DEFAULT_SAVE)
  })

  it('merges partial saved payload with defaults', () => {
    const manager = new SaveManager({
      getItem: vi.fn(() => JSON.stringify({ highestUnlockedLevel: 3 })),
      setItem: vi.fn()
    })

    expect(manager.load()).toEqual({
      highestUnlockedLevel: 3,
      comfortMode: true,
      volume: 1,
      version: 1
    })
  })

  it('returns false when saving throws', () => {
    const manager = new SaveManager({
      getItem: vi.fn(),
      setItem: vi.fn(() => {
        throw new Error('quota')
      })
    })

    expect(manager.save(DEFAULT_SAVE)).toBe(false)
  })
})
