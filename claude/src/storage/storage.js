// Storage facade: localStorage with in-memory fallback.

let useLocal = true;
let memoryStore = new Map();
let fallbackNotified = false;

function checkLocalStorage() {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

useLocal = checkLocalStorage();

const listeners = new Set();

export function onFallback(cb) {
  listeners.add(cb);
}

function notifyFallback() {
  if (fallbackNotified) return;
  fallbackNotified = true;
  for (const cb of listeners) cb();
}

const NS = 'robotwave:';
const ns = (key) => (key.startsWith(NS) ? key : NS + key);

export function get(key, defaultValue = null) {
  const k = ns(key);
  if (useLocal) {
    try {
      const raw = localStorage.getItem(k);
      if (raw === null) return defaultValue;
      try {
        return JSON.parse(raw);
      } catch {
        console.warn(`[storage] corrupt JSON for ${key}; using default`);
        return defaultValue;
      }
    } catch {
      useLocal = false;
      notifyFallback();
    }
  }
  const raw = memoryStore.get(k);
  return raw !== undefined ? raw : defaultValue;
}

export function set(key, value) {
  const k = ns(key);
  if (useLocal) {
    try {
      localStorage.setItem(k, JSON.stringify(value));
      return;
    } catch {
      useLocal = false;
      notifyFallback();
    }
  }
  memoryStore.set(k, value);
}

export function has(key) {
  const k = ns(key);
  if (useLocal) {
    try {
      return localStorage.getItem(k) !== null;
    } catch {
      useLocal = false;
      notifyFallback();
    }
  }
  return memoryStore.has(k);
}

export function remove(key) {
  const k = ns(key);
  if (useLocal) {
    try {
      localStorage.removeItem(k);
      return;
    } catch {
      useLocal = false;
      notifyFallback();
    }
  }
  memoryStore.delete(k);
}
