import { describe, expect, it } from 'vitest'
import { neuerBingoEntwurf } from '../src/logik/bingo'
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
import type { Aktion } from '../src/logik/zustand'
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
    const vorrat = Array.from({ length: 24 }, (_, i) => ({
      text: `Eintrag ${i}`,
      derbheit: 'harmlos' as const,
    }))
    const bingo: Aktion = {
      art: 'spielVorbereiten',
      entwurf: neuerBingoEntwurf(vorrat, 1, JETZT),
    }
    const abend = spiele(
      [
        bingo,
        { art: 'rundeStarten', id: 'r1', saat: 2, jetzt: JETZT },
        { art: 'bingoGetippt', id: 'r1', eintrag: 'Eintrag 3', jetzt: JETZT },
        bingo,
        { art: 'entwurfGeaendert', neu: { modus: 'gemeinsam' } },
        { art: 'rundeStarten', id: 'r2', saat: 3, jetzt: JETZT },
        {
          art: 'spielVorbereiten',
          entwurf: {
            art: 'prognose',
            fragen: [{ typ: 'uhrzeit', text: 'Wann?' }],
            ende: '23:00',
            einsatz: '',
          },
        },
        { art: 'rundeStarten', id: 'r3', saat: 4, jetzt: JETZT },
        { art: 'prognoseGetippt', id: 'r3', spielerId: 's0', tipp: JETZT + 60_000 },
        { art: 'prognoseGetippt', id: 'r3', spielerId: 's1', tipp: 'nie' },
        {
          art: 'spielVorbereiten',
          entwurf: {
            art: 'woerter',
            pruefung: 'mitspieler',
            limit: 15,
            einsatz: '',
            woerter: ['a', 'b', 'c', 'd'].map((text) => ({ text, stufe: 'leicht', von: 's1' })),
          },
        },
        { art: 'rundeStarten', id: 'r4', saat: 5, jetzt: JETZT },
        bingo,
      ],
      laufenderAbend(),
    )
    expect(sichere(a, abend)).toBe(true)
    expect(lade(a)).toEqual(abend)
  })

  it('lädt auch Odds Game, Aufgaben und Foto-Bingo', () => {
    const jetzt = JETZT
    const mutprobe = { art: 'odds' as const, mutprobe: 'singst', von: 's0', fuer: 's1' }
    const topf = ['A', 'B', 'C', 'D'].map((text) => ({ text, punkte: 2 }))
    const aufgaben = { art: 'aufgaben' as const, limit: 0, eigene: [], topf, einsatz: '' }
    const eintraege = Array.from({ length: 9 }, (_, i) => `Ding ${i}`)
    const foto = { art: 'foto' as const, eintraege, limit: 15, einsatz: 'Eis' }
    const fund = (feld: string, fotoId: string | null) => ({ feld, spielerId: 's0', fotoId })
    const mit = spiele(
      [
        { art: 'spielVorbereiten', entwurf: mutprobe },
        { art: 'rundeStarten', id: 'o', saat: 1, jetzt },
        { art: 'oddsChance', id: 'o', bis: 3, zahl: 2 },
        { art: 'oddsZahl', id: 'o', zahl: 2 },
        { art: 'oddsErgebnis', id: 'o', ergebnis: 'gemacht', jetzt },
        { art: 'spielVorbereiten', entwurf: aufgaben },
        { art: 'rundeStarten', id: 'a', saat: 1, jetzt },
        { art: 'aufgabeGetauscht', id: 'a', spielerId: 's0' },
        { art: 'aufgabeErgebnis', id: 'a', spielerId: 's0', ergebnis: 'geschafft' },
        { art: 'spielVorbereiten', entwurf: foto },
        { art: 'rundeStarten', id: 'f', saat: 1, jetzt },
        { art: 'fotoGefunden', id: 'f', fund: fund('Ding 1', 'foto-a') },
        { art: 'fotoGefunden', id: 'f', fund: fund('Ding 2', null) },
      ],
      laufenderAbend(),
    )
    expect(mit.abend!.runden).toHaveLength(3)
    for (const entwurf of [mutprobe, aufgaben, foto]) {
      const a = ablage()
      const zustand = spiele([{ art: 'spielVorbereiten', entwurf }], mit)
      sichere(a, zustand)
      expect(lade(a)).toEqual(zustand)
    }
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

  it('übernimmt einen Abend aus Version 1', () => {
    const { runden: _r, entwurf: _e, ansicht: _a, ...alt } = laufenderAbend().abend!
    const zustand = { entwurf: startZustand().entwurf, abend: { ...alt, wertungen: [] } }
    const a = ablage({ [SCHLUESSEL]: JSON.stringify({ version: 1, zustand }) })
    expect(lade(a)).toEqual(laufenderAbend())
    expect(a.daten.has(SCHLUESSEL_UNLESBAR)).toBe(false)
  })

  it('übernimmt eine vorbereitete Prognose aus Version 2', () => {
    const { entwurf, abend } = laufenderAbend()
    const prognose = { art: 'prognose', typ: 'jaNein', frage: 'Regnet es?', ende: '', einsatz: 'X' }
    const zustand = { entwurf, abend: { ...abend, entwurf: prognose, ansicht: { art: 'entwurf' } } }
    const a = ablage({ [SCHLUESSEL]: JSON.stringify({ version: 2, zustand }) })
    expect(lade(a).abend!.entwurf).toEqual({
      art: 'prognose',
      fragen: [{ text: 'Regnet es?', typ: 'jaNein' }],
      ende: '',
      einsatz: 'X',
    })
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
    [
      'kaputte Runde',
      JSON.stringify({
        version: VERSION,
        zustand: {
          ...startZustand(),
          abend: { ...laufenderAbend().abend, runden: [{ art: 'bingo', id: 'x' }] },
        },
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
