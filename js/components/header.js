/**
 * Persistent application header with navigation and theme toggle.
 */
import { APP_CONFIG, NAV_ITEMS } from '../config.js';
import { getState, setState, subscribe } from '../core/state.js';
import { navigate } from '../core/router.js';
import { el, clear } from '../utils/dom.js';

const THEME_CYCLE = ['system', 'light', 'dark'];
const THEME_LABELS = {
  system: 'Theme: Auto',
  light: 'Theme: Light',
  dark: 'Theme: Dark',
};

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') {
    root.setAttribute('data-theme', theme);
  } else {
    root.removeAttribute('data-theme');
  }
}

export function mountHeader(container) {
  function render(state) {
    applyTheme(state.theme);

    const brand = el(
      'a',
      {
        className: 'brand',
        href: '#/',
        onClick: (event) => {
          event.preventDefault();
          navigate('/');
        },
      },
      el('img', {
        className: 'brand-icon',
        src: './assets/icons/favicon.svg',
        alt: '',
        'aria-hidden': 'true',
      }),
      el('span', {}, APP_CONFIG.name),
    );

    const navLinks = NAV_ITEMS.map((item) =>
      el(
        'a',
        {
          className: `nav-link${state.currentRoute === item.path ? ' is-active' : ''}`,
          href: `#${item.path}`,
          'aria-current': state.currentRoute === item.path ? 'page' : null,
          onClick: (event) => {
            event.preventDefault();
            navigate(item.path);
          },
        },
        item.label,
      ),
    );

    const themeButton = el(
      'button',
      {
        type: 'button',
        className: 'btn btn-ghost',
        'aria-label': 'Cycle color theme',
        onClick: () => {
          const currentIndex = THEME_CYCLE.indexOf(getState().theme);
          const nextTheme = THEME_CYCLE[(currentIndex + 1) % THEME_CYCLE.length];
          setState({ theme: nextTheme });
        },
      },
      THEME_LABELS[state.theme] || THEME_LABELS.system,
    );

    const headerInner = el(
      'div',
      { className: 'container header-inner' },
      brand,
      el('nav', { className: 'nav-group', 'aria-label': 'Primary' }, navLinks, themeButton),
    );

    clear(container);
    container.append(headerInner);
  }

  render(getState());
  return subscribe(render);
}
