// Thin, failure-safe wrappers around localStorage. Some browsers (private
// modes, full disks, strict privacy settings) throw on access, so every call
// is guarded and reports whether it worked instead of crashing the app.

import { sanitizeTasks } from './tasks.js';

export const STORAGE_KEYS = {
  tasks: 'cue.tasks.v1',
  theme: 'cue.theme',
};

export function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Checks whether this browser lets us save anything at all. */
export function isStorageAvailable() {
  const probe = 'cue.probe';
  try {
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function parseTasks(raw) {
  if (!raw) return [];
  try {
    return sanitizeTasks(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function loadTasks() {
  return parseTasks(readStorage(STORAGE_KEYS.tasks));
}

export function saveTasks(tasks) {
  return writeStorage(STORAGE_KEYS.tasks, JSON.stringify(tasks));
}
