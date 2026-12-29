/**
 * Safe localStorage wrapper with namespaced keys and JSON serialization.
 */
import { APP_CONFIG } from '../config.js';

function getKey(key) {
  return `${APP_CONFIG.storagePrefix}${key}`;
}

export function loadItem(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(getKey(key));
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveItem(key, value) {
  try {
    window.localStorage.setItem(getKey(key), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeItem(key) {
  try {
    window.localStorage.removeItem(getKey(key));
    return true;
  } catch {
    return false;
  }
}
