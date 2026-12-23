import { expect, it } from 'vitest'
import {
  aufgabenEnde,
  aufgabenPunkte,
  mitEigener,
  neuerAufgabenEntwurf,
} from '../src/logik/aufgaben'
import type { AufgabenEntwurf, AufgabenRunde } from '../src/logik/typen'
import type { Vorschlag } from '../src/logik/zufall'
import { JETZT, laufenderAbend, spiele } from './hilfe'

const VORRAT: Vorschlag[] = Array.from({ length: 30 }, (_, i) => ({
  text: `Aufgabe ${i}`,
  derbheit: i % 2 ? 'derb' : 'harmlos',
}))
const EIGENE = { text: 'Eigene Aufgabe', punkte: 2 }

const starte = (neu: Partial<AufgabenEntwurf> = {}, saat = 1) =>
  spiele(
    [
      {
        art: 'spielVorbereiten',
        entwurf: { ...neuerAufgabenEntwurf(VORRAT, laufenderAbend().abend!, 7), ...neu },
      },
      { art: 'rundeStarten', id: 'a', saat, jetzt: JETZT },
    ],
    laufenderAbend(),
  )
const runde = (z: ReturnType<typeof starte>) => z.abend!.runden[0] as AufgabenRunde

it('gibt jedem eine andere Aufgabe, eigene sind sicher dabei', () => {
  const empfaenger = new Set<string>()
  for (let saat = 0; saat < 30; saat++) {
    const { zettel } = runde(starte({ eigene: [EIGENE] }, saat))
    expect(zettel.map((z) => z.spielerId)).toEqual(['s0', 's1', 's2'])
    expect(new Set(zettel.map((z) => z.aufgabe.text)).size).toBe(3)
    empfaenger.add(zettel.find((z) => z.aufgabe.text === EIGENE.text)!.spielerId)
  }
  expect(empfaenger.size).toBe(3)
})

it('lässt jeden einmal tauschen', () => {
  const vorher = starte()
  const einmal = spiele([{ art: 'aufgabeGetauscht', id: 'a', spielerId: 's1' }], vorher)
  expect(runde(einmal).zettel[1]!.aufgabe).toEqual(runde(vorher).vorrat[0])
  expect(runde(einmal).zettel[0]).toEqual(runde(vorher).zettel[0])
  const zweimal = spiele([{ art: 'aufgabeGetauscht', id: 'a', spielerId: 's1' }], einmal)
  expect(runde(zweimal)).toEqual(runde(einmal))
})

it('zählt nur Geschafftes und lässt sich korrigieren', () => {
  const z = spiele(
    [
      { art: 'aufgabeErgebnis', id: 'a', spielerId: 's0', ergebnis: 'geschafft' },
      { art: 'aufgabeErgebnis', id: 'a', spielerId: 's1', ergebnis: 'gekniffen' },
      { art: 'aufgabeErgebnis', id: 'a', spielerId: 's2', ergebnis: 'geschafft' },
      { art: 'aufgabeErgebnis', id: 'a', spielerId: 's2', ergebnis: null },
    ],
    starte(),
  )
  const { punkte } = runde(z).zettel[0]!.aufgabe
  expect([1, 3]).toContain(punkte)
  expect(aufgabenPunkte(runde(z))).toEqual([{ spielerId: 's0', punkte }])
})

it('kennt das Ende nur mit Zeitlimit', () => {
  expect(aufgabenEnde(runde(starte({ limit: 15 })))).toBe(JETZT + 15 * 60_000)
  expect(aufgabenEnde(runde(starte({ limit: 0 })))).toBeNull()
})

it('startet nicht, wenn die Aufgaben nicht für alle reichen', () => {
  expect(starte({ topf: [], eigene: [EIGENE] }).abend!.runden).toEqual([])
})

it('nimmt keine doppelten eigenen Aufgaben an', () => {
  const entwurf = neuerAufgabenEntwurf(VORRAT, { runden: [] }, 1)
  expect(mitEigener({ ...entwurf, eigene: [EIGENE] }, { ...EIGENE, punkte: 3 })).toEqual([EIGENE])
})

it('wiederholt am selben Abend nichts, solange genug da ist', () => {
  const { abend } = starte()
  const benutzt = runde(starte()).zettel.map((z) => z.aufgabe.text)
  const topf = neuerAufgabenEntwurf(VORRAT, abend!, 3).topf.map((a) => a.text)
  expect(topf).toHaveLength(24)
  expect(topf.filter((t) => benutzt.includes(t))).toEqual([])
})
