import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { pruefeBild, starteAbend } from './hilfe'

const h1 = (page: Page) => page.locator('h1')

/** Hält den Finger auf das Feld, liest das Wort und lässt wieder los. */
async function schaue(page: Page, feld: Locator, waehrend?: () => Promise<void>) {
  await expect(feld).toContainText('Halten zum Ansehen')
  await expect(feld.locator('strong')).toHaveCount(0)
  await feld.hover()
  await page.mouse.down()
  const wort = await feld.locator('strong').innerText()
  await waehrend?.()
  await page.mouse.up()
  // Danach steht das Wort nirgends mehr auf der Seite, auch nicht unsichtbar.
  expect(await page.content()).not.toContain(wort)
  return wort
}

test('mit Zeugen: Wörter geheim ansehen, tauschen, Ergebnis eintragen', async ({ page }, info) => {
  await page.clock.install({ time: new Date(2026, 11, 31, 23, 50) })
  await starteAbend(page)
  await page.getByRole('button', { name: /Wörter einbauen/ }).tap()
  await page.getByRole('button', { name: 'Ein Zeuge' }).tap()
  await page.getByRole('button', { name: '15 Min.' }).tap()
  await pruefeBild(page, info, '40-woerter-vorbereiten')

  await page.getByRole('button', { name: 'Eigenes Wort' }).tap()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Wort', { exact: true }).fill('Pinguinparade')
  await dialog.getByRole('button', { name: 'Schwer' }).tap()
  await dialog.getByRole('button', { name: 'Kim' }).tap()
  await pruefeBild(page, info, '41-eigenes-wort')
  await dialog.getByRole('button', { name: 'In den Topf' }).tap()
  await expect(dialog.getByText('Ist im Topf')).toBeVisible()
  await dialog.getByRole('button', { name: 'Fertig' }).tap()
  await expect(page.getByText('Davon 1 von euch')).toBeVisible()

  await page.getByRole('button', { name: 'Wörter ändern' }).tap()
  await pruefeBild(page, info, '42-woerter-aendern')
  await dialog.getByRole('button', { name: 'Fertig' }).tap()
  await page.getByRole('button', { name: 'Wörter verteilen' }).tap()

  const gesehen: Record<string, string> = {}
  for (let i = 0; i < 4; i++) {
    const knopf = page.getByRole('button', { name: /^Ich bin / })
    const name = (await knopf.innerText()).replace('Ich bin ', '')
    if (i === 0) await pruefeBild(page, info, '43-woerter-weitergabe')
    await knopf.tap()
    await expect(h1(page)).toHaveText(`Psst, ${name}!`)
    await expect(page.getByRole('button', { name: 'Gemerkt' })).toBeDisabled()

    const zeuge = page.locator('.halten', { hasText: 'Du bist Zeuge für' })
    if (i > 0) {
      const fuer = (await zeuge.locator('span').innerText()).replace('Du bist Zeuge für ', '')
      expect(await schaue(page, zeuge)).toBe(gesehen[fuer])
    }
    if (i < 3) {
      const meins = page.locator('.halten', { hasText: 'Dein Wort' })
      const bild = i === 1 ? () => pruefeBild(page, info, '44-wort-sichtbar') : undefined
      gesehen[name] = await schaue(page, meins, bild)
      if (name === 'Kim') expect(gesehen.Kim).not.toBe('Pinguinparade')
      if (i === 1) {
        await page.getByRole('button', { name: 'Einmal tauschen' }).tap()
        await expect(page.getByRole('button', { name: 'Gemerkt' })).toBeDisabled()
        const neu = await schaue(page, meins)
        expect(neu).not.toBe(gesehen[name])
        gesehen[name] = neu
        await expect(page.getByRole('button', { name: 'Einmal tauschen' })).toHaveCount(0)
        await pruefeBild(page, info, '45-wort-verdeckt')
      }
    }
    await page.getByRole('button', { name: 'Gemerkt' }).tap()
  }
  await expect(h1(page)).toHaveText('Alle haben ihr Wort')
  await page.getByRole('button', { name: 'Los geht’s' }).tap()
  await expect(h1(page)).toHaveText('Noch 15 Min.')

  await page.getByRole('button', { name: 'Wort nochmal ansehen' }).tap()
  await dialog.getByRole('button', { name: 'Toni' }).tap()
  await expect(dialog.locator('.halten')).toHaveCount(2)
  expect(await schaue(page, dialog.locator('.halten', { hasText: 'Dein Wort' }))).toBe(gesehen.Toni)
  await pruefeBild(page, info, '46-wort-nochmal')
  await dialog.getByRole('button', { name: 'Schließen' }).tap()

  const zeile = (name: string) => page.getByRole('group', { name })
  await zeile('Alex').getByRole('button', { name: 'Geschafft' }).tap()
  await zeile('Kim').getByRole('button', { name: 'Aufgeflogen' }).tap()
  await pruefeBild(page, info, '47-woerter-laeuft')

  await page.clock.setSystemTime(new Date(2027, 0, 1, 0, 6))
  await page.reload()
  await expect(h1(page)).toHaveText('Die Zeit ist um')
  await page.getByRole('button', { name: 'Runde beenden' }).tap()
  await expect(h1(page)).toHaveText('Alex hat’s geschafft!')
  await expect(page.locator('.tipps li')).toHaveCount(3)
  await expect(page.locator('.tipps')).toContainText(gesehen.Alex!)
  await pruefeBild(page, info, '48-woerter-ergebnis')
})

test('auf Vertrauen und ohne Zeitlimit', async ({ page }) => {
  await starteAbend(page)
  await page.getByRole('button', { name: /Wörter einbauen/ }).tap()
  await page.getByRole('button', { name: 'Ohne' }).tap()
  await page.getByRole('button', { name: 'Wörter verteilen' }).tap()
  for (const name of ['Alex', 'Kim', 'Toni']) {
    await page.getByRole('button', { name: `Ich bin ${name}` }).tap()
    await expect(page.locator('.halten')).toHaveCount(1)
    await schaue(page, page.locator('.halten'))
    await page.getByRole('button', { name: 'Gemerkt' }).tap()
  }
  await page.getByRole('button', { name: 'Los geht’s' }).tap()
  await expect(h1(page)).toHaveText('Ohne Zeitlimit')
  for (const name of ['Alex', 'Kim', 'Toni']) {
    await page.getByRole('group', { name }).getByRole('button', { name: 'Geschafft' }).tap()
  }
  await expect(h1(page)).toHaveText('Alle sind durch')
  await page.getByRole('button', { name: 'Runde beenden' }).tap()
  await expect(h1(page)).toHaveText('Alle haben’s geschafft!')
  await expect(page.locator('.rang-punkte')).toHaveCount(3)
})
