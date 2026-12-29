/**
 * Settings view — demonstrates reactive state + localStorage persistence.
 */
import { getState, setState } from '../core/state.js';
import { showToast } from '../components/toast.js';
import { el } from '../utils/dom.js';

export function renderSettingsView() {
  const { theme } = getState();

  const themeSelect = el(
    'select',
    {
      id: 'theme-select',
      className: 'select',
      onChange: (event) => {
        const nextTheme = event.target.value;
        setState({ theme: nextTheme });
        showToast(`Theme set to ${nextTheme}.`);
      },
    },
    el('option', { value: 'system', selected: theme === 'system' }, 'System (Auto)'),
    el('option', { value: 'light', selected: theme === 'light' }, 'Light'),
    el('option', { value: 'dark', selected: theme === 'dark' }, 'Dark'),
  );

  return el(
    'section',
    { className: 'container view' },
    el(
      'header',
      { className: 'view-header' },
      el('span', { className: 'badge' }, 'Route: #/settings'),
      el('h1', { className: 'view-title' }, 'Settings'),
      el(
        'p',
        { className: 'view-subtitle' },
        'Preferences are stored in localStorage via js/core/storage.js and synced reactively through js/core/state.js.',
      ),
    ),
    el(
      'article',
      { className: 'card' },
      el('h2', { className: 'card-title' }, 'Appearance'),
      el(
        'div',
        { className: 'field' },
        el('label', { className: 'field-label', htmlFor: 'theme-select' }, 'Color Theme'),
        themeSelect,
      ),
    ),
  );
}
