import { Howl } from 'howler';
import { manifest } from '../config/assetsManifest.js';

export class AudioSystem {
  constructor() {
    this.sounds = new Map();
    this.unlocked = false;
  }

  preload() {
    for (const [slot, path] of Object.entries(manifest.sfx || {})) {
      this.load(slot, path);
    }
  }

  load(slot, path) {
    if (this.sounds.has(slot)) return;
    const sound = new Howl({
      src: [path],
      preload: true,
      onloaderror: () => {
        // Silent: placeholder/missing assets are expected per README.
      },
    });
    this.sounds.set(slot, sound);
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    for (const sound of this.sounds.values()) {
      if (sound.state() === 'loaded') sound.volume(0).play().stop().volume(1);
    }
  }

  play(slot) {
    if (!this.unlocked) return;
    const sound = this.sounds.get(slot);
    if (sound && sound.state() === 'loaded') {
      sound.play();
    }
    // Missing/unloaded sounds are silent by design — placeholders fall through.
  }

  pauseAll() {
    for (const sound of this.sounds.values()) {
      sound.pause();
    }
  }

  resumeAll() {
    for (const sound of this.sounds.values()) {
      sound.play();
    }
  }
}
