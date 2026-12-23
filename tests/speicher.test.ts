import { describe, expect, it } from 'vitest'
import {
  SCHLUESSEL,
  SCHLUESSEL_UNLESBAR,
  VERSION,
  entpacke,
  lade,
  sichere,
  verpacke,
} from '../src/logik/speicher'
import { startZustand } from '../src/logik/zustand'
import { JETZT, laufenderAbend, spiele } from './hilfe'

function ablage(inhalt: Record<string, string> = {}) {
  const daten = new Map(Object.entries(inhalt))
  return {
    daten,
    getItem: (k: string) => daten.get(k) ?? null,
    setItem: (k: string, v: string) => void daten.set(k, v),
  }
}

describe('Speicher', () => {
  it('lädt einen laufenden Abend genau so, wie er war', () => {
    const a = ablage()
    const abend = laufenderAbend()
    abend.abend!.wertungen.push({
      id: 'w1',
      spielerId: 's1',
      punkte: 5,
      grund: 'Bingo',
      zeit: JETZT,
    })
    expect(sichere(a, abend)).toBe(true)
    expect(lade(a)).toEqual(abend)
  })

  it('macht auch mitten im Einrichten weiter', () => {
    const a = ablage()
    const z = spiele([
      { art: 'eventGetippt', typ: 'firma' },
      { art: 'zusatzGewaehlt', event: { typ: 'firma', art: 'feier' } },
      { art: 'derbheitGewaehlt', derbheit: 'harmlos' },
      { art: 'nameDazu', name: 'Alex' },
    ])
    sichere(a, z)
    expect(lade(a)).toEqual(z)
  })

  it('beginnt ohne gespeicherten Stand von vorn', () => {
    expect(lade(ablage())).toEqual(startZustand())
  })

  it.each([
    ['kaputtes JSON', '{"version":1,'],
    ['falscher Aufbau', JSON.stringify({ version: 1, zustand: { abend: 7 } })],
    [
      'Schritt ohne Auswahl',
      JSON.stringify({
        version: 1,
        zustand: { ...startZustand(), entwurf: { ...startZustand().entwurf, schritt: 'spieler' } },
      }),
    ],
    ['neuere Version', JSON.stringify({ version: VERSION + 1, zustand: startZustand() })],
  ])('hebt einen unlesbaren Stand auf: %s', (_, text) => {
    const a = ablage({ [SCHLUESSEL]: text })
    expect(lade(a)).toEqual(startZustand())
    expect(a.daten.get(SCHLUESSEL_UNLESBAR)).toBe(text)
  })

  it('stürzt nicht ab, wenn der Browser das Speichern verbietet', () => {
    const gesperrt = {
      getItem: () => {
        throw new Error('gesperrt')
      },
      setItem: () => {
        throw new Error('gesperrt')
      },
    }
    expect(lade(gesperrt)).toEqual(startZustand())
    expect(sichere(gesperrt, startZustand())).toBe(false)
  })

  it('schreibt die Versionsnummer mit', () => {
    const text = verpacke(startZustand())
    expect(JSON.parse(text).version).toBe(VERSION)
    expect(entpacke(text)).toEqual(startZustand())
  })
})
