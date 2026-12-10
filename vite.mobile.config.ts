import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

/**
 * Dedicated Vite build target for the streamlined Capacitor Android mobile app.
 * Outputs to `dist-mobile/` with `index.html` as the WebView entry point,
 * keeping the existing desktop web build (`dist/`) completely untouched.
 */
export default defineConfig(() => {
  return {
    base: './',
    cacheDir: 'node_modules/.vite-mobile-cache',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'rename-mobile-html-to-index',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const outDir = path.resolve(import.meta.dirname, 'dist-mobile');
          const mobileHtml = path.join(outDir, 'mobile.html');
          const indexHtml = path.join(outDir, 'index.html');
          if (fs.existsSync(mobileHtml)) {
            fs.renameSync(mobileHtml, indexHtml);
          }
          // Strip legacy reference archive from mobile bundle so APK/AAB stays lean
          const legacyDir = path.join(outDir, 'assets', 'aistudio');
          if (fs.existsSync(legacyDir)) {
            fs.rmSync(legacyDir, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      outDir: 'dist-mobile',
      emptyOutDir: true,
      rollupOptions: {
        input: {
          main: path.resolve(import.meta.dirname, 'mobile.html'),
        },
        output: {
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash][extname]',
        },
      },
    },
  };
});
