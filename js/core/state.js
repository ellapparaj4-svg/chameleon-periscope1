/**
 * Lightweight reactive state store.
 */
import { APP_CONFIG } from '../config.js';
import { loadItem, saveItem } from './storage.js';

const initialState = {
  theme: loadItem('theme', APP_CONFIG.defaultTheme),
  currentRoute: APP_CONFIG.defaultRoute,
  preferences: loadItem('preferences', {
    compactCards: false,
  }),
};

let state = structuredClone(initialState);
const subscribers = new Set();

export function getState() {
  return state;
}

export function setState(patch) {
  const partial = typeof patch === 'function' ? patch(state) : patch;
  state = { ...state, ...partial };

  if ('theme' in partial) {
    saveItem('theme', state.theme);
  }
  if ('preferences' in partial) {
    saveItem('preferences', state.preferences);
  }

  for (const listener of subscribers) {
    listener(state);
  }
}

export function subscribe(listener) {
  subscribers.add(listener);
  return () => subscribers.delete(listener);
}
