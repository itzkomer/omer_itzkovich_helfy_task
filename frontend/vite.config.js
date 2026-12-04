import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * The assignment requires every source file to stay `.js`, including the ones
 * that contain JSX. Vite's esbuild pre-transform treats `.js` as plain
 * JavaScript by default, so we force the `jsx` loader for everything under
 * `src/` (both for the dev server and for dependency pre-bundling).
 */
export default defineConfig({
  plugins: [react({ include: /\.(js|jsx)$/ })],
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.js$/,
    exclude: [],
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: { '.js': 'jsx' },
    },
  },
  server: {
    port: 3000,
    strictPort: true,
  },
  preview: {
    port: 3000,
    strictPort: true,
  },
});
