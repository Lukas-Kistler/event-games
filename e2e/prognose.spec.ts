import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { pruefeBild, starteAbend } from './hilfe'

const h1 = (page: Page) => page.locator('h1')
const tippAb = (page: Page) => page.getByRole('button', { name: 'Tipp abgeben' }).tap()

test('Uhrzeit: verdeckt tippen, über Mitternacht auflösen, zurücknehmen', async ({ page }, info) => {
  await page.clock.install({ time: new Date(2026, 11, 31, 23, 0) })
  await starteAbend(page)
  await page.getByRole('button', { name: /Live-Prognosen/ }).tap()
  await expect(page.getByRole('button', { name: 'Erst eine Frage' })).toBeDisabled()
  await pruefeBild(page, info, '30-prognose-vorbereiten')

  const ersteSeite = await page.locator('.vorschlaege').innerText()
  await page.getByRole('button', { name: 'Andere zeigen' }).tap()
  await expect(page.locator('.vorschlaege')).not.toHaveText(ersteSeite)

  await page.getByLabel('Was tippt ihr?').fill('Wann stimmt jemand ein altes Lied an, das wirklich alle kennen?')
  await expect(page.getByRole('button', { name: 'Uhrzeit' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByLabel('Muss passieren bis').fill('00:30')
  await page.getByRole('button', { name: 'Vorschlag', exact: true }).tap()
  await page.getByRole('button', { name: 'Jetzt tippen' }).tap()

  await expect(page.getByText('Gib das Handy an Alex')).toBeVisible()
  await pruefeBild(page, info, '31-prognose-weitergabe')
  await page.getByRole('button', { name: 'Ich bin Alex' }).tap()
  const uhr = page.getByLabel('Um wie viel Uhr?')
  await uhr.fill('00:45')
  await expect(page.getByText('Zu spät')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tipp abgeben' })).toBeDisabled()
  await uhr.fill('23:50')
  await expect(page.getByText('Also in 50 Min.')).toBeVisible()
  await pruefeBild(page, info, '32-prognose-tippen')
  await tippAb(page)

  // Der Tipp von Alex ist weg, bevor Kim das Handy bekommt.
  await expect(page.getByText('Gib das Handy an Kim')).toBeVisible()
  await expect(page.locator('body')).not.toContainText('23:50')
  await page.getByRole('button', { name: 'Ich bin Kim' }).tap()
  await uhr.fill('00:10')

  // Neu laden mitten im Tippen: Es steht wieder der neutrale Bildschirm da.
  await page.reload()
  await expect(page.getByText('Gib das Handy an Kim')).toBeVisible()
  await page.getByRole('button', { name: 'Ich bin Kim' }).tap()
  await uhr.fill('00:10')
  await tippAb(page)
  await page.getByRole('button', { name: 'Ich bin Toni' }).tap()
  await page.getByRole('button', { name: 'Passiert nicht' }).tap()
  await tippAb(page)

  await expect(page.locator('.tipps li')).toHaveText([/Alex.*23:50/, /Kim.*00:10/, /Toni.*Passiert nicht/])
  await pruefeBild(page, info, '33-prognose-offen')

  await page.clock.setSystemTime(new Date(2027, 0, 1, 0, 8))
  await page.getByRole('button', { name: 'Jetzt passiert' }).tap()
  const wann = page.getByRole('dialog').getByLabel('Uhrzeit')
  await expect(wann).toHaveValue('00:08')
  await wann.fill('22:00')
  await expect(page.getByText('läuft erst seit 23:00')).toBeVisible()
  await wann.fill('00:00')
  await pruefeBild(page, info, '34-prognose-wann')
  await page.getByRole('button', { name: 'Auflösen' }).tap()

  await expect(h1(page)).toHaveText('Alex und Kim waren am nächsten dran!')
  await pruefeBild(page, info, '35-prognose-ergebnis')
  await page.getByRole('button', { name: 'Wieder öffnen' }).tap()
  await page.getByRole('button', { name: 'Nicht passiert' }).tap()
  await expect(h1(page)).toHaveText('Toni lag richtig!')
  await page.locator('.fuss').getByRole('button', { name: 'Zum Abend' }).tap()
  await expect(page.locator('.rangliste li').first()).toContainText(/Toni.*3/)
})

test('Ja oder Nein: zwei Prognosen gleichzeitig, jemand setzt aus', async ({ page }, info) => {
  await starteAbend(page)
  for (const frage of ['Hält noch jemand eine Rede?', 'Regnet es noch?']) {
    await page.getByRole('button', { name: /^Live-Prognosen/ }).tap()
    await page.getByLabel('Was tippt ihr?').fill(frage)
    await page.getByRole('button', { name: 'Jetzt tippen' }).tap()
    await page.getByRole('button', { name: 'Ich bin Alex' }).tap()
    await page.getByRole('button', { name: 'Ja', exact: true }).tap()
    await tippAb(page)
    await page.getByRole('button', { name: 'Kim tippt nicht mit' }).tap()
    if (frage.startsWith('Regnet')) break
    await page.getByRole('button', { name: 'Ich bin Toni' }).tap()
    await page.getByRole('button', { name: 'Nein', exact: true }).tap()
    await tippAb(page)
    await page.getByRole('button', { name: 'Zum Abend' }).tap()
  }
  await page.goBack()
  await expect(page.getByRole('button', { name: /Regnet es noch.*Toni muss noch tippen/ })).toBeVisible()
  await pruefeBild(page, info, '36-startseite-prognosen')
  await page.getByRole('button', { name: /Hält noch jemand eine Rede/ }).tap()
  await page.getByRole('button', { name: 'Jetzt passiert' }).tap()
  await expect(h1(page)).toHaveText('Alex lag richtig!')
  await expect(page.locator('.rang-punkte')).toHaveText(/2/)
})
