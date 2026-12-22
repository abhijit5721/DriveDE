import { VitePWA } from 'vite-plugin-pwa';

/// <reference types="vitest" />
import path from 'path';
import { fileURLToPath } from 'url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { visualizer } from 'rollup-plugin-visualizer';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // Register the service worker after parsing instead of as a blocking <script>
      // in <head> (it cost ~0.3 s of first paint on slow 4G).
      injectRegister: 'script-defer',
      includeAssets: ['icons/*.png', 'icons/*.svg'],
      manifest: {
        name: 'DriveDE - Fahrschule App',
        short_name: 'DriveDE',
        description: 'Deine App für die praktische Fahrprüfung in Deutschland',
        theme_color: '#1e40af',
        background_color: '#1e40af',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,woff2}'],
        // static blog pages are server-rendered HTML, not SPA routes:
        // keep them out of the precache and out of the SPA navigation fallback
        // three.js (driver's view) is lazy and large: ordinary users must never download it
        globIgnores: ['blog/**', 'assets/three-*.js', 'assets/SpotDriverView-*.js'],
        navigateFallbackDenylist: [/^\/blog(\/|$)/, /^\/pruefung(\/|$)/, /^\/exam(\/|$)/, /^\/sitemap\.xml$/, /\.(txt|md|xml)$/],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    }),
    // opt-in bundle report: ANALYZE=1 vite build writes dist/stats.json
    ...(process.env.ANALYZE ? [visualizer({ filename: 'dist/stats.json', template: 'raw-data', gzipSize: true })] : []),
  ],
  build: {
    sourcemap: false,
    minify: true,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        // stable chunk name so the service worker can leave it out of the precache
        manualChunks(id: string) {
          if (id.includes('/node_modules/three/')) return 'three';
          return undefined;
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.tsx',
    testTimeout: 15000,
    exclude: ['**/node_modules/**', '**/dist/**', '**/tests/**', '**/demo-video/**'],
  },
});
