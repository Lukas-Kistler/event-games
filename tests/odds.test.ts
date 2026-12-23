import { expect, it } from 'vitest'
import { istTreffer, neuerOddsEntwurf, oddsDran, oddsPunkte } from '../src/logik/odds'
import type { OddsRunde } from '../src/logik/typen'
import type { Vorschlag } from '../src/logik/zufall'
import { JETZT, laufenderAbend, spiele } from './hilfe'

const VORRAT: Vorschlag[] = ['laut singst', 'kurz tanzt'].map((text) => ({
  text,
  derbheit: 'harmlos',
}))

/** Alex (s0) fordert Kim (s1) heraus. */
const start = spiele(
  [
    {
      art: 'spielVorbereiten',
      entwurf: { art: 'odds', mutprobe: 'laut singst??', von: 's0', fuer: 's1' },
    },
    { art: 'rundeStarten', id: 'o', saat: 1, jetzt: JETZT },
  ],
  laufenderAbend(),
)
const runde = (z = start) => z.abend!.runden[0] as OddsRunde
const zahlen = (fuer: number, von: number) =>
  spiele(
    [
      { art: 'oddsChance', id: 'o', bis: 5, zahl: fuer },
      { art: 'oddsZahl', id: 'o', zahl: von },
    ],
    start,
  )

it('fragt erst die herausgeforderte Person, dann die andere', () => {
  expect(runde().mutprobe).toBe('laut singst')
  expect(oddsDran(runde())).toBe('s1')
  // Zu früh oder außerhalb der Chance zählt nicht.
  expect(runde(spiele([{ art: 'oddsZahl', id: 'o', zahl: 1 }], start))).toEqual(runde())
  expect(runde(spiele([{ art: 'oddsChance', id: 'o', bis: 5, zahl: 6 }], start))).toEqual(runde())
  const eine = spiele([{ art: 'oddsChance', id: 'o', bis: 5, zahl: 4 }], start)
  expect(oddsDran(runde(eine))).toBe('s0')
  expect(oddsDran(runde(spiele([{ art: 'oddsZahl', id: 'o', zahl: 7 }], eine)))).toBe('s0')
  expect(oddsDran(runde(zahlen(4, 2)))).toBeNull()
})

it('gibt 3 Punkte fürs Machen und 1 fürs Kneifen an die andere Person', () => {
  const treffer = zahlen(4, 4)
  expect(istTreffer(runde(treffer))).toBe(true)
  const ende = (ergebnis: OddsRunde['ergebnis']) =>
    runde(spiele([{ art: 'oddsErgebnis', id: 'o', ergebnis, jetzt: JETZT }], treffer))
  expect(oddsPunkte(ende('gemacht'))).toEqual([{ spielerId: 's1', punkte: 3 }])
  expect(oddsPunkte(ende('gekniffen'))).toEqual([{ spielerId: 's0', punkte: 1 }])
  expect(ende(null).beendet).toBeNull()
})

it('geht ohne Treffer leer aus oder noch einmal los', () => {
  const daneben = zahlen(4, 2)
  const ende = runde(
    spiele([{ art: 'oddsErgebnis', id: 'o', ergebnis: null, jetzt: JETZT }], daneben),
  )
  expect(ende.beendet).toBe(JETZT)
  expect(oddsPunkte(ende)).toEqual([])
  const nochmal = runde(spiele([{ art: 'oddsNochmal', id: 'o' }], daneben))
  expect(nochmal).toEqual(runde())
})

it('schlägt zwei verschiedene Leute und eine neue Mutprobe vor', () => {
  for (let saat = 0; saat < 20; saat++) {
    const entwurf = neuerOddsEntwurf(VORRAT, start.abend!, saat)
    expect(entwurf.von).not.toBe(entwurf.fuer)
    expect(entwurf.mutprobe).toBe('kurz tanzt')
  }
})

it('startet nicht gegen sich selbst oder ohne Mutprobe', () => {
  for (const falsch of [{ fuer: 's0' }, { mutprobe: ' ' }, { von: 'weg' }]) {
    const z = spiele(
      [
        {
          art: 'spielVorbereiten',
          entwurf: { art: 'odds', mutprobe: 'x', von: 's0', fuer: 's1', ...falsch },
        },
        { art: 'rundeStarten', id: 'o', saat: 1, jetzt: JETZT },
      ],
      laufenderAbend(),
    )
    expect(z.abend!.runden).toEqual([])
  }
})
