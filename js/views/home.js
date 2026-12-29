/**
 * Home view — Phase 1 architecture overview.
 */
import { APP_CONFIG } from '../config.js';
import { navigate } from '../core/router.js';
import { showToast } from '../components/toast.js';
import { el } from '../utils/dom.js';

const MODULES = [
  {
    title: 'Semantic HTML5 Shell',
    path: 'index.html',
    description:
      'Accessible landmark structure with skip link, header, main outlet, footer, and live toast region.',
  },
  {
    title: 'Modular CSS Layers',
    path: 'css/',
    description:
      'Clean separation across reset, adaptive theme tokens, layout shell, reusable components, and utilities.',
  },
  {
    title: 'ES6 Core Modules',
    path: 'js/core/',
    description:
      'Zero-dependency reactive state store, hash router, pub/sub event bus, and safe localStorage persistence.',
  },
];

export function renderHomeView() {
  const header = el(
    'header',
    { className: 'view-header' },
    el('span', { className: 'badge' }, `${APP_CONFIG.phase} · Ready`),
    el('h1', { id: 'home-title', className: 'view-title' }, APP_CONFIG.name),
    el(
      'p',
      { className: 'view-subtitle' },
      'Project structure, styling tokens, and JavaScript modules are initialized and ready for feature development.',
    ),
    el(
      'div',
      { className: 'actions mt-2' },
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => navigate('/explore'),
        },
        'Open Explore View',
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn-secondary',
          onClick: () => showToast('Architecture check: modules active.'),
        },
        'Test Toast Notification',
      ),
    ),
  );

  const cards = MODULES.map((mod) =>
    el(
      'article',
      { className: 'card' },
      el('h2', { className: 'card-title' }, mod.title),
      el('code', { className: 'code-chip' }, mod.path),
      el('p', { className: 'card-body' }, mod.description),
    ),
  );

  return el(
    'section',
    { className: 'container view', 'aria-labelledby': 'home-title' },
    header,
    el('div', { className: 'grid grid-cols-auto' }, cards),
  );
}
