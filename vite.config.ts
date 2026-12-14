import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Served from https://<user>.github.io/nihongo-flashcards/
export default defineConfig({
  base: '/nihongo-flashcards/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Nihongo Flash – Học tiếng Nhật',
        short_name: 'Nihongo Flash',
        description: 'Học từ vựng tiếng Nhật qua flashcard theo chủ đề, có audio và quiz.',
        lang: 'vi',
        theme_color: '#e5484d',
        background_color: '#fbf6ee',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // cache the app and every word's mp3 so the app works offline
        globPatterns: ['**/*.{js,css,html,svg,png,mp3,woff2}'],
        // JLPT audio (~870 files) is cached on first play instead of downloaded up front
        globIgnores: ['**/audio/n5-*.mp3', '**/audio/n4-*.mp3', '**/audio/g-*.mp3'],
        runtimeCaching: [
          {
            urlPattern: /\/audio\/(n[45]-\d+|g-[\w-]+)\.mp3$/,
            handler: 'CacheFirst',
            options: { cacheName: 'jlpt-audio', expiration: { maxEntries: 1000 }, rangeRequests: true },
          },
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//,
            handler: 'CacheFirst',
            options: { cacheName: 'google-fonts', expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
        ],
      },
    }),
  ],
})
