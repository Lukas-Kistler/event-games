import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { pruefeBild, starteAbend } from './hilfe'

const h1 = (page: Page) => page.locator('h1')
const abgeben = (page: Page) => page.getByRole('button', { name: 'Tipps abgeben' }).tap()

/** Löscht die Vorschläge und trägt eigene Fragen ein. */
async function frage(page: Page, ...fragen: string[]) {
  const weg = page.getByRole('button', { name: / löschen$/ })
  while ((await weg.count()) > 0) await weg.first().tap()
  for (const f of fragen) {
    await page.getByLabel('Eigene Frage').fill(f)
    await page.getByRole('button', { name: 'Dazu', exact: true }).tap()
  }
}

test('mehrere Fragen in einem Durchgang, einzeln auflösen, über Mitternacht', async ({ page }, info) => {
  await page.clock.install({ time: new Date(2026, 11, 31, 23, 0) })
  await starteAbend(page)
  await page.getByRole('button', { name: /^Live-Prognosen/ }).tap()
  // Drei Vorschläge liegen bereit, man könnte sofort loslegen.
  await expect(page.getByRole('button', { name: '3 Fragen tippen' })).toBeEnabled()
  await pruefeBild(page, info, '30-prognose-vorbereiten')
  const erste = await page.locator('.fragen textarea').first().inputValue()
  await page.getByRole('button', { name: / neu würfeln$/ }).first().tap()
  await expect(page.locator('.fragen textarea').first()).not.toHaveValue(erste)
  await page.getByRole('button', { name: 'Noch ein Vorschlag' }).tap()
  await expect(page.locator('.fragen li')).toHaveCount(4)

  await frage(page, 'Wann stimmt jemand ein altes Lied an?', 'Hält noch jemand eine Rede?')
  await expect(page.locator('.fragetyp')).toHaveText(['Uhrzeit', 'Ja oder Nein'])
  await page.getByText('Ende und Einsatz').tap()
  await page.getByLabel('Muss passieren bis').fill('00:30')
  await page.getByRole('button', { name: 'Vorschlag', exact: true }).tap()
  await pruefeBild(page, info, '37-prognose-einstellungen')
  await page.getByRole('button', { name: '2 Fragen tippen' }).tap()

  await expect(page.getByText('Gib das Handy an Alex')).toBeVisible()
  await pruefeBild(page, info, '31-prognose-weitergabe')
  await page.getByRole('button', { name: 'Ich bin Alex' }).tap()
  const uhr = page.getByLabel('Uhrzeit')
  await uhr.fill('00:45')
  await expect(page.getByText('Zu spät')).toBeVisible()
  await page.getByRole('button', { name: 'Ja', exact: true }).tap()
  await expect(page.getByRole('button', { name: 'Noch 1 offen' })).toBeDisabled()
  await uhr.fill('23:50')
  await expect(page.getByText('Also in 50 Min.')).toBeVisible()
  await pruefeBild(page, info, '32-prognose-tippen')
  await abgeben(page)

  // Die Tipps von Alex sind weg, bevor Kim das Handy bekommt.
  await expect(page.getByText('Gib das Handy an Kim')).toBeVisible()
  await expect(page.locator('body')).not.toContainText('23:50')
  await page.getByRole('button', { name: 'Ich bin Kim' }).tap()
  await uhr.fill('00:10')

  // Neu laden mitten im Tippen: Es steht wieder der neutrale Bildschirm da.
  await page.reload()
  await page.getByRole('button', { name: 'Ich bin Kim' }).tap()
  await expect(uhr).toHaveValue('')
  await uhr.fill('00:10')
  await page.getByRole('button', { name: 'Nein', exact: true }).tap()
  await abgeben(page)
  await page.getByRole('button', { name: 'Ich bin Toni' }).tap()
  await page.getByRole('button', { name: 'Passiert nicht' }).tap()
  await page.getByRole('button', { name: 'Nein', exact: true }).tap()
  await abgeben(page)

  const lied = page.getByRole('article', { name: /altes Lied/ })
  const rede = page.getByRole('article', { name: /eine Rede/ })
  await expect(lied.locator('.tipps li')).toHaveText([/Alex.*23:50/, /Kim.*00:10/, /Toni.*Passiert nicht/])
  await pruefeBild(page, info, '33-prognosen-offen')

  await rede.getByRole('button', { name: 'Ist passiert' }).tap()
  await expect(rede).toContainText('Alex lag richtig!')
  await expect(lied.getByRole('button', { name: 'Ist passiert' })).toBeVisible()

  await page.clock.setSystemTime(new Date(2027, 0, 1, 0, 8))
  await lied.getByRole('button', { name: 'Ist passiert' }).tap()
  const wann = page.getByRole('dialog').getByLabel('Uhrzeit')
  await expect(wann).toHaveValue('00:08')
  await wann.fill('22:00')
  await expect(page.getByText('läuft erst seit 23:00')).toBeVisible()
  await wann.fill('00:00')
  await pruefeBild(page, info, '34-prognose-wann')
  await page.getByRole('button', { name: 'Auflösen' }).tap()
  await expect(lied).toContainText('Alex und Kim waren am nächsten dran!')
  await pruefeBild(page, info, '35-prognosen-geloest')

  await lied.getByRole('button', { name: 'Rückgängig' }).tap()
  await lied.getByRole('button', { name: 'Passiert nicht' }).tap()
  await expect(lied).toContainText('Toni lag richtig!')
  await page.getByRole('button', { name: 'Zum Abend' }).tap()
  await expect(page.locator('.rangliste li')).toHaveText([/Toni.*3/, /Alex.*2/, /Kim.*0/])

  await page.getByRole('button', { name: /Wann stimmt jemand.*Toni lag richtig/ }).tap()
  await expect(h1(page)).toHaveText('Toni lag richtig!')
  await pruefeBild(page, info, '38-prognose-nachschauen')
})

test('neue Fragen, während andere noch offen sind, und jemand setzt aus', async ({ page }, info) => {
  await starteAbend(page)
  await page.getByRole('button', { name: /^Live-Prognosen/ }).tap()
  await frage(page, 'Hält noch jemand eine Rede?')
  await page.getByRole('button', { name: 'Frage tippen' }).tap()
  await page.getByRole('button', { name: 'Ich bin Alex' }).tap()
  await page.getByRole('button', { name: 'Ja', exact: true }).tap()
  await abgeben(page)
  await page.getByRole('button', { name: 'Kim setzt aus' }).tap()
  await page.getByRole('button', { name: 'Ich bin Toni' }).tap()
  await page.getByRole('button', { name: 'Nein', exact: true }).tap()
  await abgeben(page)

  await page.getByRole('button', { name: 'Neue Fragen' }).tap()
  await frage(page, 'Regnet es noch?')
  await page.getByRole('button', { name: 'Frage tippen' }).tap()
  await page.goBack()
  await expect(page.getByRole('button', { name: /2 Prognosen.*Alex muss noch tippen/ })).toBeVisible()
  await pruefeBild(page, info, '36-startseite-prognosen')

  await page.getByRole('button', { name: /2 Prognosen/ }).tap()
  await page.getByRole('button', { name: 'Abbrechen' }).tap()
  await page.getByRole('dialog').getByRole('button', { name: 'Löschen' }).tap()
  await expect(h1(page)).toHaveText('Eure Prognosen')
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('button', { name: 'Ist passiert' }).tap()
  await expect(page.getByRole('article')).toContainText('Alex lag richtig!')
})
