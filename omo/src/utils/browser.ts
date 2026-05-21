export type BrowserProbe = {
  hasWebGL: boolean
  hasPointerLock: boolean
  isTouchOnly: boolean
}

export type BrowserContract =
  | { supported: true; reason: null }
  | {
      supported: false
      reason: 'webgl_unavailable' | 'pointer_lock_unavailable' | 'desktop_only'
    }

export function getBrowserContract(probe: BrowserProbe): BrowserContract {
  if (!probe.hasWebGL) return { supported: false, reason: 'webgl_unavailable' }
  if (!probe.hasPointerLock) return { supported: false, reason: 'pointer_lock_unavailable' }
  if (probe.isTouchOnly) return { supported: false, reason: 'desktop_only' }
  return { supported: true, reason: null }
}
