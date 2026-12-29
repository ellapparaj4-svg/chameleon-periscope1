/**
 * Non-blocking toast notification helper.
 */
import { el, qs } from '../utils/dom.js';

const DEFAULT_DURATION_MS = 2800;

export function showToast(message, duration = DEFAULT_DURATION_MS) {
  const region = qs('#toast-region');
  if (!region) return;

  const toast = el('div', { className: 'toast' }, message);
  region.append(toast);

  window.setTimeout(() => {
    toast.remove();
  }, duration);
}
