import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { pruefeBild, starteAbend } from './hilfe'

const h1 = (page: Page) => page.locator('h1')
const knopf = (page: Page, name: string | RegExp) => page.getByRole('button', { name })

/** Ein echtes, einfarbiges Bild, größer als das gespeicherte Format */
async function testbild(page: Page) {
  const url = await page.evaluate(() => {
    const flaeche = document.createElement('canvas')
    flaeche.width = 2400
    flaeche.height = 1800
    const stift = flaeche.getContext('2d')!
    stift.fillStyle = 'crimson'
    stift.fillRect(0, 0, 2400, 1800)
    stift.fillStyle = 'white'
    stift.arc(1200, 900, 500, 0, 7)
    stift.fill()
    return flaeche.toDataURL('image/jpeg')
  })
  return { name: 'foto.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(url.split(',')[1]!, 'base64') }
}

const anzahlFotos = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((ja) => {
        const db = indexedDB.open('event-games-fotos', 1)
        db.onsuccess = () => {
          const zahl = db.result.transaction('fotos').objectStore('fotos').count()
          zahl.onsuccess = () => {
            db.result.close()
            ja(zahl.result)
          }
        }
      }),
  )

test('Odds Game: daneben, nochmal, Treffer', async ({ page }, info) => {
  await starteAbend(page)
  await knopf(page, /Odds Game/).tap()
  const wer = page.getByRole('group', { name: 'Wer fordert heraus?' })
  const wen = page.getByRole('group', { name: 'Wen?' })
  await wer.getByRole('button', { name: 'Alex' }).tap()
  await wen.getByRole('button', { name: 'Kim' }).tap()
  // Alex und Kim tauschen die Rollen, statt dass eine Person gegen sich selbst spielt.
  await wer.getByRole('button', { name: 'Kim' }).tap()
  await expect(wen.getByRole('button', { name: 'Alex' })).toHaveAttribute('aria-pressed', 'true')
  await wer.getByRole('button', { name: 'Alex' }).tap()

  const feld = page.getByLabel(/Wie hoch sind die Chancen/)
  const vorher = await feld.inputValue()
  await knopf(page, 'Andere').tap()
  await expect(feld).not.toHaveValue(vorher)
  await feld.fill('auf dem Tisch singst')
  await pruefeBild(page, info, '50-odds-vorbereiten')
  await knopf(page, 'Herausfordern').tap()

  const waehle = async (name: string, zahl: string, chance?: string, bild?: string) => {
    await knopf(page, `Ich bin ${name}`).tap()
    if (chance) {
      const chancen = page.getByRole('group', { name: /1 zu/ })
      await chancen.getByRole('button', { name: chance, exact: true }).tap()
    }
    const zahlen = page.getByRole('group', { name: 'Deine geheime Zahl' })
    await zahlen.getByRole('button', { name: zahl, exact: true }).tap()
    if (bild) await pruefeBild(page, info, bild)
    await knopf(page, 'Zahl merken').tap()
  }
  await waehle('Kim', '7', '20', '51-odds-zahl')
  await pruefeBild(page, info, '52-odds-weitergabe')
  await knopf(page, 'Ich bin Alex').tap()
  // Alex sieht die Chance, aber nicht, welche Zahl Kim genommen hat.
  await expect(page.getByText('Die Chancen stehen 1 zu 20.')).toBeVisible()
  await expect(page.locator('.zahlen [aria-pressed="true"]')).toHaveCount(0)
  await page.locator('.zahlen').getByRole('button', { name: '8', exact: true }).tap()
  await knopf(page, 'Zahl merken').tap()
  await expect(h1(page)).toHaveText('Glück gehabt, Kim!')
  await pruefeBild(page, info, '53-odds-daneben')

  await knopf(page, 'Gleiche Frage nochmal').tap()
  await waehle('Kim', '2', '3')
  await waehle('Alex', '2')
  await expect(h1(page)).toHaveText('Treffer! Kim muss ran.')
  await pruefeBild(page, info, '54-odds-treffer')
  await knopf(page, 'Gemacht').tap()
  await expect(h1(page)).toHaveText('Kim hat’s gemacht!')
  await pruefeBild(page, info, '55-odds-ergebnis')
})

test('Real-Life-Aufgaben: eigene, tauschen, Ergebnis', async ({ page }, info) => {
  await page.clock.install({ time: new Date(2026, 11, 31, 21, 0) })
  await starteAbend(page)
  await knopf(page, /Real-Life-Aufgaben/).tap()
  await knopf(page, '15 Min.').tap()
  await page.getByText('Eigene Aufgaben').tap()
  await knopf(page, '3 Punkte').tap()
  await page.getByLabel('Aufgabe', { exact: true }).fill('Lerne von jemandem einen Zungenbrecher')
  await page.keyboard.press('Enter')
  await expect(page.locator('.eintraege li')).toContainText('3 Punkte')
  await pruefeBild(page, info, '60-aufgaben-vorbereiten')
  await knopf(page, 'Aufgaben ziehen').tap()

  await expect(h1(page)).toHaveText('Noch 15 Min.')
  await expect(page.getByText('Lerne von jemandem einen Zungenbrecher')).toBeVisible()
  const zeile = (name: string) => page.getByRole('group', { name })
  const alt = await zeile('Kim').locator('.frage').innerText()
  await zeile('Kim').getByRole('button', { name: 'Einmal tauschen' }).tap()
  await expect(zeile('Kim').locator('.frage')).not.toHaveText(alt)
  await expect(zeile('Kim').getByRole('button', { name: 'Einmal tauschen' })).toHaveCount(0)
  await zeile('Alex').getByRole('button', { name: 'Geschafft' }).tap()
  await zeile('Kim').getByRole('button', { name: 'Gekniffen' }).tap()
  await pruefeBild(page, info, '61-aufgaben-laufen')

  await page.clock.setSystemTime(new Date(2026, 11, 31, 21, 16))
  await page.reload()
  await expect(h1(page)).toHaveText('Die Zeit ist um')
  await knopf(page, 'Runde beenden').tap()
  await expect(h1(page)).toHaveText('Alex hat’s geschafft!')
  await expect(page.locator('.rang-punkte')).toHaveCount(1)
  await pruefeBild(page, info, '62-aufgaben-ergebnis')
})

test('Foto-Bingo: fotografieren, ansehen, löschen, volle Reihe', async ({ page }, info) => {
  await starteAbend(page)
  await knopf(page, /Foto-Bingo/).tap()
  await expect(page.locator('.eintraege li')).toHaveCount(9)
  await pruefeBild(page, info, '70-foto-vorbereiten')
  await knopf(page, 'Karte aufdecken').tap()
  const felder = page.locator('.fotokarte button')
  await expect(felder).toHaveCount(9)
  await pruefeBild(page, info, '71-foto-karte')

  const dialog = page.getByRole('dialog')
  const bild = await testbild(page)
  const finde = async (i: number, name: string, bildname?: string) => {
    await felder.nth(i).tap()
    if (bildname) await pruefeBild(page, info, `${bildname}a`)
    await dialog.locator('input[type=file]').setInputFiles(bild)
    await expect(dialog.getByRole('button', { name: 'Zählt' })).toBeDisabled()
    await dialog.getByRole('button', { name }).tap()
    if (bildname) await pruefeBild(page, info, `${bildname}b`)
    await dialog.getByRole('button', { name: 'Zählt' }).tap()
    await expect(dialog).toHaveCount(0)
    await expect(felder.nth(i).locator('img')).toBeVisible()
  }
  await finde(0, 'Alex', '72-foto-finden')
  await finde(1, 'Kim')
  await finde(4, 'Kim')
  expect(await anzahlFotos(page)).toBe(3)

  await felder.nth(4).tap()
  await expect(dialog.getByText('Gefunden von Kim')).toBeVisible()
  await expect(dialog.locator('img')).toHaveJSProperty('naturalWidth', 1200)
  await pruefeBild(page, info, '73-foto-ansehen')
  await dialog.getByRole('button', { name: 'Fund löschen' }).tap()
  await expect(felder.nth(4)).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(() => anzahlFotos(page)).toBe(2)

  await finde(2, 'Kim')
  await expect(page.locator('.fotokarte .in-linie')).toHaveCount(3)
  await page.reload()
  await expect(page.locator('.fotokarte img')).toHaveCount(3)
  await pruefeBild(page, info, '74-foto-reihe')

  // Eine kaputte Datei darf nichts kaputt machen.
  await felder.nth(8).tap()
  await dialog
    .locator('input[type=file]')
    .setInputFiles({ name: 'x.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('kein Bild') })
  await expect(dialog.getByText('Das Foto ließ sich nicht öffnen.')).toBeVisible()
  await dialog.getByRole('button', { name: 'Schließen' }).tap()

  await knopf(page, 'Runde beenden').tap()
  await expect(h1(page)).toHaveText('Kim gewinnt!')
  await pruefeBild(page, info, '75-foto-ergebnis')
  await knopf(page, 'Runde löschen').tap()
  await dialog.getByRole('button', { name: /löschen/i }).tap()
  await expect(h1(page)).toHaveText('Silvester')
  await expect.poll(() => anzahlFotos(page)).toBe(0)
})

test('lange Namen passen auch in die neuen Spiele', async ({ page }, info) => {
  const lang = 'Maximiliane-Sophie'
  await starteAbend(page, [lang, 'Bartholomäus-Theo'])
  await pruefeBild(page, info, '80-abend-lang')
  await knopf(page, /Odds Game/).tap()
  await pruefeBild(page, info, '81-odds-lang')
  await knopf(page, 'Herausfordern').tap()
  for (let i = 0; i < 2; i++) {
    await knopf(page, /^Ich bin/).tap()
    if (i === 0) await knopf(page, '3').tap()
    await page.locator('.zahlen button').first().tap()
    await knopf(page, 'Zahl merken').tap()
  }
  await pruefeBild(page, info, '82-odds-treffer-lang')
  await knopf(page, /Gekniffen/).tap()
  await expect(h1(page)).toContainText('hat gekniffen!')
  await pruefeBild(page, info, '83-odds-ergebnis-lang')
})
