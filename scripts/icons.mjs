// Erzeugt die PNG-Icons aus public/icon.svg. Nur nötig, wenn sich das Icon ändert.
import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const svg = await readFile(new URL('../public/icon.svg', import.meta.url), 'utf8')
const GRUEN = '#0d2a22'
const icons = [
  { datei: 'icon-192.png', groesse: 192, anteil: 1, grund: 'transparent' },
  { datei: 'icon-512.png', groesse: 512, anteil: 1, grund: 'transparent' },
  // Android und iOS schneiden den Rand ab, deshalb sitzt das Motiv hier kleiner auf Grün.
  { datei: 'icon-maskable-512.png', groesse: 512, anteil: 0.76, grund: GRUEN },
  { datei: 'apple-touch-icon.png', groesse: 180, anteil: 0.86, grund: GRUEN },
]

const browser = await chromium.launch()
for (const { datei, groesse, anteil, grund } of icons) {
  const seite = await browser.newPage({ viewport: { width: groesse, height: groesse } })
  await seite.setContent(
    `<style>body{margin:0;height:100vh;display:grid;place-items:center;background:${grund}}
     svg{width:${anteil * 100}%;display:block}</style>${svg}`,
  )
  await seite.screenshot({
    path: new URL(`../public/${datei}`, import.meta.url).pathname,
    omitBackground: true,
  })
  await seite.close()
}
await browser.close()
