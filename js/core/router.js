/**
 * Minimal hash-based client-side router.
 */
import { APP_CONFIG } from '../config.js';
import { setState } from './state.js';
import { clear } from '../utils/dom.js';

const routes = new Map();
let outletEl = null;

export function registerRoute(path, renderFn) {
  routes.set(normalizePath(path), renderFn);
}

export function navigate(path) {
  const normalized = normalizePath(path);
  if (window.location.hash !== `#${normalized}`) {
    window.location.hash = `#${normalized}`;
  } else {
    renderCurrentRoute();
  }
}

export function startRouter(outlet) {
  outletEl = outlet;
  window.addEventListener('hashchange', renderCurrentRoute);
  renderCurrentRoute();
}

function normalizePath(path) {
  if (!path || path === '#') return APP_CONFIG.defaultRoute;
  const cleaned = path.replace(/^#/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

function renderCurrentRoute() {
  if (!outletEl) return;

  const path = normalizePath(window.location.hash);
  const renderFn = routes.get(path) || routes.get(APP_CONFIG.defaultRoute);

  setState({ currentRoute: routes.has(path) ? path : APP_CONFIG.defaultRoute });
  clear(outletEl);

  if (renderFn) {
    const viewNode = renderFn();
    outletEl.append(viewNode);
  }
}
