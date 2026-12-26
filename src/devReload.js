/**
 * DEVELOPMENT ONLY: don't let code changes reload a game in progress.
 *
 * The dev server (see vite.config.js) turns its "reload the page" messages into a
 * "game:code-changed" event. If you're between games (loading screen or the end
 * screen), the page reloads right away. Otherwise a notice offers to reload now,
 * and the page reloads by itself once you reach the end screen.
 */

import { Game } from './core/Game.js';

const SAFE_TO_RELOAD = new Set([null, 'Preloader', 'Post_Post_Credits']);

export function installDevReload(hot) {
  let pending = false;
  let notice = null;

  const isSafe = () => SAFE_TO_RELOAD.has(Game.sceneManager?.currentName ?? null);

  const showNotice = () => {
    if (notice) return;
    notice = document.createElement('div');
    notice.id = 'dev-reload-notice';
    notice.textContent = 'Code changed: the game will reload when this playthrough ends. ';
    const button = document.createElement('button');
    button.textContent = 'Reload now';
    button.addEventListener('click', () => window.location.reload());
    notice.appendChild(button);
    document.body.appendChild(notice);
  };

  hot.on('game:code-changed', () => {
    pending = true;
    if (isSafe()) window.location.reload();
    else showNotice();
  });

  // Game.sceneManager only exists once the game has started
  const watchScenes = () => {
    if (!Game.sceneManager) return requestAnimationFrame(watchScenes);
    Game.sceneManager.onSceneChange(() => {
      if (pending && isSafe()) window.location.reload();
    });
  };
  watchScenes();
}
