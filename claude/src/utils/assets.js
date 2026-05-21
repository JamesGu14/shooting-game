import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Howl } from 'howler';
import { manifest } from '../config/assetsManifest.js';

const loader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

const loadedModels = new Map();
const loadedTextures = new Map();
const loadedSounds = new Map();

function getPlaceholderMesh(color = 0xff00ff) {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.MeshBasicMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'placeholder';
  return mesh;
}

export function loadModel(slot, color = 0xff00ff) {
  const path = manifest.models?.[slot];
  if (!path) {
    console.error(`[Asset] Missing model slot: ${slot}`);
    return Promise.resolve(getPlaceholderMesh(color));
  }
  if (loadedModels.has(slot)) return Promise.resolve(loadedModels.get(slot).clone());

  return new Promise((resolve) => {
    loader.load(
      path,
      (gltf) => {
        loadedModels.set(slot, gltf.scene);
        resolve(gltf.scene.clone());
      },
      undefined,
      (err) => {
        console.error(`[Asset] Failed to load model ${slot} at ${path}:`, err.message);
        resolve(getPlaceholderMesh(color));
      }
    );
  });
}

export function loadTexture(slot) {
  const path = manifest.images?.[slot];
  if (!path) {
    console.error(`[Asset] Missing image slot: ${slot}`);
    return Promise.resolve(null);
  }
  if (loadedTextures.has(slot)) return Promise.resolve(loadedTextures.get(slot));

  return new Promise((resolve) => {
    textureLoader.load(
      path,
      (tex) => {
        loadedTextures.set(slot, tex);
        resolve(tex);
      },
      undefined,
      (err) => {
        console.error(`[Asset] Failed to load texture ${slot} at ${path}:`, err.message);
        resolve(null);
      }
    );
  });
}

export function loadSound(slot) {
  const path = manifest.sfx?.[slot];
  if (!path) {
    console.warn(`[Asset] Missing sfx slot: ${slot}`);
    return null;
  }
  if (loadedSounds.has(slot)) return loadedSounds.get(slot);

  const sound = new Howl({
    src: [path],
    preload: true,
    onloaderror: (_id, err) => {
      console.error(`[Asset] Failed to load sound ${slot} at ${path}:`, err);
    },
  });
  loadedSounds.set(slot, sound);
  return sound;
}

export function preloadAll() {
  const promises = [];
  for (const slot of Object.keys(manifest.models || {})) {
    promises.push(loadModel(slot));
  }
  for (const slot of Object.keys(manifest.images || {})) {
    promises.push(loadTexture(slot));
  }
  for (const slot of Object.keys(manifest.sfx || {})) {
    loadSound(slot);
  }
  return Promise.all(promises);
}

export { manifest };
