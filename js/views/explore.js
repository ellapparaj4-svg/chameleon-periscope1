/**
 * Explore view — placeholder route ready for Phase 2 features.
 */
import { navigate } from '../core/router.js';
import { el } from '../utils/dom.js';

export function renderExploreView() {
  return el(
    'section',
    { className: 'container view' },
    el(
      'header',
      { className: 'view-header' },
      el('span', { className: 'badge' }, 'Route: #/explore'),
      el('h1', { className: 'view-title' }, 'Explore'),
      el(
        'p',
        { className: 'view-subtitle' },
        'This view demonstrates hash-based routing and serves as a clean entry point for upcoming feature modules.',
      ),
    ),
    el(
      'article',
      { className: 'card' },
      el('h2', { className: 'card-title' }, 'Next Steps'),
      el(
        'p',
        { className: 'card-body' },
        'Add feature views under js/views/, register their paths in js/main.js, and place reusable UI widgets in js/components/.',
      ),
      el(
        'div',
        { className: 'actions mt-2' },
        el(
          'button',
          {
            type: 'button',
            className: 'btn btn-secondary',
            onClick: () => navigate('/'),
          },
          'Back to Home',
        ),
      ),
    ),
  );
}
