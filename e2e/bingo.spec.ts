import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { pruefeBild, starteAbend } from './hilfe'

const kopf = (page: Page) => page.locator('h1')
const felder = (page: Page, karte: number) =>
  page.locator('.bingokarte').nth(karte).getByRole('button')

test('jeder eine Karte: vorbereiten, abhaken, gewinnen, zurücknehmen', async ({ page }, info) => {
  await starteAbend(page)
  await page.getByRole('button', { name: /Moment-Bingo/ }).tap()
  await expect(page.getByText('24 Einträge')).toBeVisible()

  await page.getByLabel('Eigener Eintrag').fill('Toni lacht über sich selbst')
  await page.getByRole('button', { name: 'Dazu' }).tap()
  await expect(page.getByText('25 Einträge')).toBeVisible()
  await expect(page.locator('.eintraege input').first()).toHaveValue('Toni lacht über sich selbst')
  await page.getByRole('button', { name: /löschen$/ }).nth(1).tap()
  const zweiter = await page.locator('.eintraege input').nth(1).inputValue()
  await page.getByRole('button', { name: /neu würfeln$/ }).nth(2).tap()
  await expect(page.locator('.eintraege input').nth(1)).not.toHaveValue(zweiter)
  await page.getByRole('button', { name: 'Vorschlag' }).tap()
  await expect(page.getByLabel('Einsatz')).toHaveValue(/Wer /)
  await pruefeBild(page, info, '20-bingo-vorbereiten')

  await page.getByRole('button', { name: 'Karten verteilen' }).tap()
  await expect(page.locator('.bingokarte')).toHaveCount(3)
  await pruefeBild(page, info, '21-bingo-karte')

  // Über die Namensleiste zur Karte von Kim
  await page.getByRole('button', { name: 'Kim', exact: true }).tap()
  await expect(page.getByRole('button', { name: 'Kim', exact: true })).toHaveAttribute(
    'aria-current',
    'true',
  )
  await expect(felder(page, 1).first()).toBeInViewport()

  for (let i = 0; i < 3; i++) await felder(page, 1).nth(i).tap()
  await expect(page.getByText(/^Abgehakt: /)).toBeVisible()
  const dialog = page.getByRole('dialog')
  // Andere Karten könnten mit denselben Einträgen zufällig schon ein Bingo haben, mit 3 geht das nicht.
  await expect(dialog).toHaveCount(0)
  await felder(page, 1).nth(3).tap()
  await expect(dialog).toContainText('Bingo!')
  await expect(dialog).toContainText(/Kim.* gewinn(t|en)!/)
  await pruefeBild(page, info, '22-bingo-gewonnen')

  await dialog.getByRole('button', { name: 'Rückgängig' }).tap()
  await expect(dialog).toHaveCount(0)
  await expect(felder(page, 1).nth(3)).toHaveAttribute('aria-pressed', 'false')

  await felder(page, 1).nth(3).tap()
  await dialog.getByRole('button', { name: 'Weiterspielen' }).tap()
  await expect(page.getByText('Ihr spielt weiter')).toBeVisible()
  await pruefeBild(page, info, '23-bingo-weiter')

  await page.getByRole('button', { name: /^Alle \d+ Einträge/ }).tap()
  await expect(dialog.locator('h2')).toBeInViewport({ ratio: 1 })
  await dialog.locator('[aria-pressed=false]').first().tap()
  await expect(dialog.locator('[aria-pressed=true]')).toHaveCount(5)
  await pruefeBild(page, info, '24-bingo-liste')
  await dialog.getByRole('button', { name: 'Fertig' }).tap()

  // Mitten im Spiel zu und wieder auf
  await page.reload()
  await expect(felder(page, 1).first()).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Runde beenden' }).tap()
  await expect(kopf(page)).toHaveText(/Kim.* gewinn(t|en)!/)
  await expect(page.getByRole('heading', { name: 'Der Einsatz' })).toBeVisible()
  await pruefeBild(page, info, '25-bingo-ergebnis')
  await page.locator('.fuss').getByRole('button', { name: 'Zum Abend' }).tap()
  await expect(kopf(page)).toHaveText('Silvester')
  await expect(page.locator('.rangliste li').first()).toContainText('5')
})

test('alle zusammen: Ziel erreichen, und die Zurück-Geste führt zum Abend', async ({
  page,
}, info) => {
  await starteAbend(page)
  await page.getByRole('button', { name: /Moment-Bingo/ }).tap()
  await page.getByRole('button', { name: 'Alle zusammen' }).tap()
  await page.getByRole('button', { name: '1', exact: true }).tap()
  await pruefeBild(page, info, '26-bingo-gemeinsam-vorbereiten')
  await page.getByRole('button', { name: 'Karte aufdecken' }).tap()
  await expect(page.getByText('0 von 1 Linie')).toBeVisible()
  await felder(page, 0).nth(0).tap()
  await felder(page, 0).nth(5).tap()
  await pruefeBild(page, info, '27-bingo-gemeinsam')

  await page.goBack()
  await expect(kopf(page)).toHaveText('Silvester')
  await expect(page.getByText('0 von 1 Linie')).toBeVisible()
  await pruefeBild(page, info, '28-startseite-laufend')
  await page.getByRole('button', { name: /0 von 1 Linie/ }).tap()

  await felder(page, 0).nth(10).tap()
  await felder(page, 0).nth(15).tap()
  await page.getByRole('dialog').getByRole('button', { name: 'Runde beenden' }).tap()
  await expect(kopf(page)).toHaveText('Gemeinsam geschafft!')
  await expect(page.locator('.rang-punkte')).toHaveCount(3)

  await page.getByRole('button', { name: 'Runde löschen' }).tap()
  await page.getByRole('dialog').getByRole('button', { name: 'Runde löschen' }).tap()
  await expect(kopf(page)).toHaveText('Silvester')
  await expect(page.locator('.rang-punkte').first()).toContainText('0')
})

test('ist die Zeit um, zeigt die App es beim nächsten Öffnen', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 31, 23, 0) })
  await starteAbend(page)
  await page.getByRole('button', { name: /Moment-Bingo/ }).tap()
  await page.getByRole('button', { name: 'Alle zusammen' }).tap()
  await page.getByLabel('Geschafft bis').fill('00:15')
  await page.getByRole('button', { name: 'Karte aufdecken' }).tap()
  await expect(page.getByText('Zeit bis 00:15')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.clock.setSystemTime(new Date(2027, 0, 1, 0, 16))
  await page.reload()
  await expect(page.getByRole('dialog')).toContainText('Die Zeit ist um')
})
