export class AudioManager {
  unlocked = false

  async unlock() {
    this.unlocked = true
  }
}
