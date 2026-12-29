/**
 * Application entry point and bootstrapper.
 */
import { mountHeader } from './components/header.js';
import { registerRoute, startRouter } from './core/router.js';
import { emit } from './core/events.js';
import { renderHomeView } from './views/home.js';
import { renderGameView } from './views/game.js';
import { renderExploreView } from './views/explore.js';
import { renderSettingsView } from './views/settings.js';
import { qs } from './utils/dom.js';

function bootstrap() {
  const headerEl = qs('#app-header');
  const mainEl = qs('#app-main');

  if (!headerEl || !mainEl) {
    console.error('Missing required mount elements (#app-header or #app-main).');
    return;
  }

  mountHeader(headerEl);

  registerRoute('/', renderHomeView);
  registerRoute('/play', renderGameView);
  registerRoute('/explore', renderExploreView);
  registerRoute('/settings', renderSettingsView);

  startRouter(mainEl);
  emit('app:ready');
}

bootstrap();
