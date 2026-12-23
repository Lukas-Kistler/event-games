import { expect, test } from '@playwright/test'
import { pruefeBild, richteEin } from './hilfe'

const h1 = 'h1'

test('ein ganzer Abend von der Auswahl bis zur Endwertung', async ({ page }, info) => {
  const fehler: string[] = []
  page.on('pageerror', (e) => fehler.push(e.message))
  page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()))

  await page.goto('')
  await expect(page.locator(h1)).toHaveText('Was geht heute?')
  await pruefeBild(page, info, '01-event')

  await page.getByRole('button', { name: 'Firma / Büro' }).tap()
  await pruefeBild(page, info, '02-firma')
  await page.getByRole('button', { name: 'Zurück' }).tap()

  await page.getByRole('button', { name: 'Geburtstag' }).tap()
  await pruefeBild(page, info, '03-alter')
  await page.getByRole('button', { name: '26 bis 45' }).tap()
  await pruefeBild(page, info, '04-derbheit')
  await page.getByRole('button', { name: /^Derb/ }).tap()

  const start = page.getByRole('button', { name: 'Abend starten' })
  await expect(start).toBeDisabled()
  await pruefeBild(page, info, '05-spieler-leer')
  const feld = page.getByLabel('Name', { exact: true })
  await feld.fill('Alex')
  await page.getByRole('button', { name: 'Dazu' }).tap()
  await feld.fill('alex')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Den Namen gibt es schon.')).toBeVisible()
  await feld.fill('Kim')
  await page.keyboard.press('Enter')
  // Ohne „Dazu“ zu tippen: Der Name darf trotzdem nicht verloren gehen.
  await feld.fill('Toni')
  await feld.blur()
  await expect(page.getByRole('button', { name: 'Toni entfernen' })).toBeVisible()
  await pruefeBild(page, info, '06-spieler')
  await start.tap()

  await expect(page.locator(h1)).toHaveText('Geburtstag')
  await pruefeBild(page, info, '07-startseite')

  await page.getByRole('button', { name: /^Derb/ }).tap()
  await pruefeBild(page, info, '08-derbheit-aendern')
  await page.getByRole('button', { name: /^Harmlos/ }).tap()
  await expect(page.getByRole('button', { name: /^Harmlos/ })).toBeVisible()

  await page.getByRole('button', { name: 'Spieler ändern' }).tap()
  await page.getByLabel('Neu dabei').fill('Robin')
  await page.getByRole('button', { name: 'Dazu' }).tap()
  await page.getByRole('button', { name: 'Kim: Pause' }).tap()
  await page.getByLabel('Name von Toni ändern').fill('Tony')
  await page.getByLabel('Name von Toni ändern').press('Enter')
  await pruefeBild(page, info, '09-spieler-aendern')
  await page.getByRole('button', { name: 'Fertig' }).tap()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('.rangliste li')).toHaveText([/Alex/, /Kim.*macht Pause/, /Tony/, /Robin/])

  await page.getByRole('button', { name: 'Abend beenden' }).tap()
  await pruefeBild(page, info, '10-beenden')
  await page.getByRole('dialog').getByRole('button', { name: 'Abend beenden' }).tap()
  await expect(page.locator(h1)).toHaveText('Feierabend!')
  await pruefeBild(page, info, '11-abschluss')

  await page.getByRole('button', { name: 'Doch weiterspielen' }).tap()
  await expect(page.locator(h1)).toHaveText('Geburtstag')
  await page.getByRole('button', { name: 'Abend beenden' }).tap()
  await page.getByRole('dialog').getByRole('button', { name: 'Abend beenden' }).tap()
  await page.getByRole('button', { name: 'Neuen Abend starten' }).tap()
  await expect(page.locator(h1)).toHaveText('Was geht heute?')
  expect(fehler).toEqual([])
})

test('macht nach dem Schließen an derselben Stelle weiter', async ({ page, context }) => {
  await page.goto('')
  await richteEin(page, ['Alex', 'Kim'])
  await page.reload()
  await expect(page.getByRole('button', { name: 'Kim entfernen' })).toBeVisible()
  await page.getByRole('button', { name: 'Abend starten' }).tap()
  await expect(page.locator(h1)).toHaveText('Silvester')

  await page.close()
  const neu = await context.newPage()
  await neu.goto('')
  await expect(neu.locator(h1)).toHaveText('Silvester')
  await expect(neu.locator('.rangliste li')).toHaveCount(2)
})

test('die Zurück-Geste geht einen Schritt zurück', async ({ page }) => {
  await page.goto('')
  await richteEin(page, ['Alex', 'Kim'])
  await page.goBack()
  await expect(page.locator(h1)).toHaveText('Wie derb darf’s werden?')
  await page.goBack()
  await expect(page.locator(h1)).toHaveText('Was geht heute?')
  await richteEin(page, [])
  await page.getByRole('button', { name: 'Abend starten' }).tap()
  await expect(page.locator(h1)).toHaveText('Silvester')
  // Der Start räumt die Schritte weg, die Geste landet nicht wieder im Einrichten.
  await expect.poll(() => page.evaluate(() => history.state)).toBeNull()
  await expect(page.locator(h1)).toHaveText('Silvester')
})

test('volle Runde mit langen Namen und vielen Punkten passt aufs Display', async ({ page }, info) => {
  await page.addInitScript(() => {
    const spieler = Array.from({ length: 10 }, (_, i) => ({
      id: `s${i}`,
      name: i % 3 === 0 ? `WWWWWWWWWWWWWWW${i}` : `Maximiliane-${i}`,
      pausiert: i === 4,
    }))
    const abend = {
      event: { typ: 'firma', art: 'arbeitstag' },
      derbheit: 'harmlos',
      spieler,
      // Jede Runde bringt dem Gewinner 5 Punkte, so kommen viele Striche zusammen.
      runden: [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4].map((gewinner, i) => {
        const felder = Array.from({ length: 16 }, (_, f) => `e${f}`)
        return {
          art: 'bingo',
          id: `r${i}`,
          einsatz: '',
          begonnen: 0,
          beendet: 1,
          modus: 'einzeln',
          eintraege: felder,
          karten: [{ spielerId: `s${gewinner}`, felder }],
          markiert: felder.slice(0, 4).map((eintrag) => ({ eintrag, zeit: 0 })),
          weiter: false,
          ziel: null,
        }
      }),
      entwurf: null,
      ansicht: { art: 'start' },
      begonnen: 0,
      beendet: null,
    }
    const entwurf = { schritt: 'event', typ: null, event: null, derbheit: null, namen: [] }
    if (!localStorage.getItem('event-games'))
      localStorage.setItem('event-games', JSON.stringify({ version: 2, zustand: { entwurf, abend } }))
  })
  await page.goto('')
  await expect(page.locator('.rangliste li')).toHaveCount(10)
  await expect(page.locator('.rang-punkte').first()).toContainText('35')
  await pruefeBild(page, info, '12-voll-startseite')
  await page.getByRole('button', { name: 'Spieler ändern' }).tap()
  await pruefeBild(page, info, '13-voll-spieler')
  await page.getByRole('button', { name: 'Fertig' }).tap()

  await page.getByRole('button', { name: /^Live-Prognosen/ }).tap()
  await page.getByLabel('Eigene Frage').fill('Wann '.padEnd(79, 'xyz ') + '?')
  await page.getByRole('button', { name: 'Dazu' }).tap()
  await page.getByText('Ende und Einsatz').tap()
  await page.getByRole('button', { name: 'Vorschlag', exact: true }).tap()
  await page.getByRole('button', { name: '4 Fragen tippen' }).tap()
  await pruefeBild(page, info, '15-voll-weitergabe')
  for (let i = 0; i < 9; i++) {
    await page.getByRole('button', { name: /^Ich bin/ }).tap()
    for (const nie of await page.getByRole('button', { name: /^(Nein|Passiert nicht)$/ }).all())
      await nie.tap()
    await page.getByRole('button', { name: 'Tipps abgeben' }).tap()
  }
  await page.getByRole('button', { name: 'Passiert nicht' }).last().tap()
  await expect(page.getByText('Alle lagen richtig!')).toBeVisible()
  await pruefeBild(page, info, '16-voll-prognose')
  await page.getByRole('button', { name: 'Zum Abend' }).tap()

  await page.getByRole('button', { name: /^Wörter einbauen/ }).tap()
  await page.getByRole('button', { name: 'Eigenes Wort' }).tap()
  await pruefeBild(page, info, '17-voll-eigenes-wort')
  await page.getByRole('button', { name: 'Fertig' }).tap()
  await page.getByRole('button', { name: 'Zurück' }).tap()

  await page.getByRole('button', { name: /^Moment-Bingo Abhaken/ }).tap()
  await page.getByRole('button', { name: 'Karten verteilen' }).tap()
  await pruefeBild(page, info, '18-voll-bingo')
  await page.getByRole('button', { name: 'Zum Abend' }).tap()

  await page.getByRole('button', { name: 'Alle 21 zeigen' }).tap()
  await expect(page.locator('.gespielt li')).toHaveCount(21)
  // Eine beendete Runde lässt sich später noch einmal ansehen.
  await page.locator('.gespielt button').first().tap()
  await expect(page.locator(h1)).toHaveText('Alle lagen richtig!')
  await page.goBack()

  await page.getByRole('button', { name: 'Abend beenden' }).tap()
  await page.getByRole('dialog').getByRole('button', { name: 'Abend beenden' }).tap()
  await expect(page.locator('.gespielt li')).toHaveCount(21)
  await expect(page.locator(h1)).toContainText('gewinnen!')
  await pruefeBild(page, info, '14-voll-abschluss')
})

test('startet nach dem ersten Laden ohne Netz', async ({ page, context }) => {
  await page.goto('')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    while (!navigator.serviceWorker.controller) await new Promise((r) => setTimeout(r, 50))
  })
  await richteEin(page, ['Alex', 'Kim'])
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Kim entfernen' })).toBeVisible()
  expect(await page.evaluate(() => document.fonts.check('20px Caprasimo'))).toBe(true)
  await page.getByRole('button', { name: 'Abend starten' }).tap()
  await expect(page.locator(h1)).toHaveText('Silvester')
})
