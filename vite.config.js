import { defineConfig } from 'vite';

export default defineConfig({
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
