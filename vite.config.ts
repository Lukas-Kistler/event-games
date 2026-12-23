import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// GitHub Pages liefert die App unter diesem Unterpfad aus.
const BASIS = '/event-games/'

export default defineConfig({
  base: BASIS,
  plugins: [
    react(),
    VitePWA({
      // Neue Versionen werden im Hintergrund geladen und gelten beim nächsten Öffnen.
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2}'],
        // Sonst wartet eine neue Version, bis die App auf dem Handy ganz beendet wurde.
        skipWaiting: true,
        clientsClaim: true,
      },
      manifest: {
        id: BASIS,
        name: 'Event Games',
        short_name: 'Event Games',
        description: 'Mini-Games für kleine Gruppen auf Events. Ein Handy reicht.',
        lang: 'de',
        start_url: BASIS,
        scope: BASIS,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0d2a22',
        theme_color: '#0d2a22',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
})
