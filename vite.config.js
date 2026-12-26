import { defineConfig } from 'vite';

/**
 * Don't reload a game in progress when files change. Every "full-reload" the dev
 * server would send becomes a "game:code-changed" event, and the page decides
 * when to reload (src/devReload.js). CSS changes still apply live.
 */
const deferPageReloads = () => ({
  name: 'defer-page-reloads',
  apply: 'serve',
  configureServer(server) {
    const hot = server.environments.client.hot;
    const send = hot.send.bind(hot);
    hot.send = (payload, ...rest) => {
      if (payload?.type === 'full-reload') {
        return send({ type: 'custom', event: 'game:code-changed', data: { path: payload.path } });
      }
      return send(payload, ...rest);
    };
  },
});

export default defineConfig({
  plugins: [deferPageReloads()],
  // Relative asset paths, so the build works from any folder (e.g. itch.io).
  base: './',
  server: {
    port: 5173,
    open: false,
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1024,
  },
});
