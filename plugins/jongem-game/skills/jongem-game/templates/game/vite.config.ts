import { defineConfig } from 'vite';
import { devScoreSdk } from './dev-sdk.ts';

// Relative asset URLs, so the build works under /g/<slug>/ on the play origin.
// The SDK script tag stays an absolute path: the play origin serves it.
export default defineConfig({
  base: './',
  plugins: [devScoreSdk()],
  server: { host: '127.0.0.1', port: 5173 },
  preview: { host: '127.0.0.1', port: 4173 },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'assets',
    target: 'es2022',
    sourcemap: false,
    modulePreload: false,
    cssCodeSplit: false,
  },
});
