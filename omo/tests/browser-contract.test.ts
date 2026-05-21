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
