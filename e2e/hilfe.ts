import { expect } from '@playwright/test'
import type { Page, TestInfo } from '@playwright/test'

/** Prüft, dass nichts seitlich übersteht und alle Tippflächen groß genug sind; macht ein Bild. */
export async function pruefeBild(page: Page, info: TestInfo, name: string) {
  await page.evaluate(() => document.fonts.ready)
  const fehler = await page.evaluate(() => {
    const funde: string[] = []
    const breite = document.documentElement.clientWidth
    if (document.documentElement.scrollWidth > breite) funde.push('Seite ist breiter als das Display')
    const dialog = document.querySelector('dialog[open]')
    for (const el of (dialog ?? document).querySelectorAll<HTMLElement>('button, input, a')) {
      const r = el.getBoundingClientRect()
      const was = el.getAttribute('aria-label') ?? el.textContent
      if (r.height < 47.5 || r.width < 47.5) funde.push(`Zu klein: ${was} ${r.width}×${r.height}`)
      if (el.closest('.karten, .namensleiste')) {
        // Wird gewischt und darf seitlich hinausragen. Der Text muss aber ins Feld passen.
        if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
          funde.push(`Text abgeschnitten: ${was}`)
      } else if (r.left < 0 || r.right > breite + 0.5) funde.push(`Ragt hinaus: ${was}`)
    }
    return funde
  })
  // Das Fenster wächst auf die ganze Seite. „fullPage“ würde die Bingo-Karten verschieben.
  const { width, height } = page.viewportSize()!
  const ganz = await page.evaluate(() => document.documentElement.scrollHeight)
  await page.setViewportSize({ width, height: Math.max(height, ganz) })
  await page.screenshot({
    path: `screenshots/${info.project.name}-${name}.png`,
    animations: 'disabled',
  })
  await page.setViewportSize({ width, height })
  expect(fehler).toEqual([])
}

/** Öffnet die App mitten in einem Silvesterabend mit Alex, Kim und Toni. */
export async function starteAbend(page: Page, namen = ['Alex', 'Kim', 'Toni']) {
  await page.goto('')
  await richteEin(page, namen)
  await page.getByRole('button', { name: 'Abend starten' }).tap()
  await expect(page.locator('h1')).toHaveText('Silvester')
}

export async function richteEin(page: Page, namen: string[]) {
  await page.getByRole('button', { name: 'Silvester' }).tap()
  await page.getByRole('button', { name: /^Frech/ }).tap()
  for (const name of namen) {
    await page.getByLabel('Name', { exact: true }).fill(name)
    await page.keyboard.press('Enter')
  }
}
