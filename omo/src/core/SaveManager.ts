export type SaveData = {
  highestUnlockedLevel: number
  comfortMode: boolean
  volume: number
  version: 1
}

export const DEFAULT_SAVE: SaveData = {
  highestUnlockedLevel: 1,
  comfortMode: true,
  volume: 1,
  version: 1
}

const SAVE_KEY = 'mecha-hero-save'

export class SaveManager {
  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'>) {}

  load(): SaveData {
    try {
      const raw = this.storage.getItem(SAVE_KEY)

      if (!raw) {
        return { ...DEFAULT_SAVE }
      }

      return { ...DEFAULT_SAVE, ...JSON.parse(raw) }
    } catch {
      return { ...DEFAULT_SAVE }
    }
  }

  save(data: SaveData): boolean {
    try {
      this.storage.setItem(SAVE_KEY, JSON.stringify(data))
      return true
    } catch {
      return false
    }
  }
}
