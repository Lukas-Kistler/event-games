import { defineConfig } from '@playwright/test'

const handy = { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173/event-games/', locale: 'de-DE', actionTimeout: 5000 },
  projects: [
    { name: '360', use: { ...handy, viewport: { width: 360, height: 640 } } },
    { name: '430', use: { ...handy, viewport: { width: 430, height: 932 } } },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/event-games/',
    reuseExistingServer: false,
  },
})
