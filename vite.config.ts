import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

// `vite build --mode wp` emits the bundle the WordPress child theme loads
// (wp-theme/businesslounge-child): relative base plus a manifest the theme reads to find
// the hashed entry files. The entry must be loaded by its exact file name (no `?ver=`):
// lazy chunks import it back, and a different URL would execute the app twice.
const WP_THEME_APP_DIR = 'wp-theme/businesslounge-child/app';

export default defineConfig(({mode}) => {
  const wp = mode === 'wp';
  return {
    base: wp ? './' : '/',
    build: wp
      ? {
          outDir: WP_THEME_APP_DIR,
          emptyOutDir: true,
          manifest: 'manifest.json',
        }
      : undefined,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
