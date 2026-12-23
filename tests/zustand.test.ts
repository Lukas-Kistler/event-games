import { describe, expect, it } from 'vitest'
import { kannStarten, startZustand } from '../src/logik/zustand'
import { JETZT, laufenderAbend, spiele } from './hilfe'

describe('Einrichten', () => {
  it('fragt nur bei Geburtstag und Firma nach', () => {
    const schritt = (typ: 'geburtstag' | 'firma' | 'barhopping' | 'silvester') =>
      spiele([{ art: 'eventGetippt', typ }]).entwurf.schritt
    expect(schritt('geburtstag')).toBe('zusatz')
    expect(schritt('firma')).toBe('zusatz')
    expect(schritt('barhopping')).toBe('derbheit')
    expect(schritt('silvester')).toBe('derbheit')
  })

  it('geht Schritt für Schritt zurück und behält die Auswahl', () => {
    let z = spiele([
      { art: 'eventGetippt', typ: 'geburtstag' },
      { art: 'zusatzGewaehlt', event: { typ: 'geburtstag', alter: '26-45' } },
      { art: 'derbheitGewaehlt', derbheit: 'derb' },
      { art: 'nameDazu', name: 'Alex' },
    ])
    const weg = []
    for (let i = 0; i < 4; i++) {
      z = spiele([{ art: 'zurueck' }], z)
      weg.push(z.entwurf.schritt)
    }
    expect(weg).toEqual(['derbheit', 'zusatz', 'event', 'event'])
    expect(z.entwurf).toMatchObject({ derbheit: 'derb', namen: ['Alex'] })
  })

  it('überspringt beim Zurückgehen die Zusatzfrage, wenn es keine gab', () => {
    const z = spiele([{ art: 'eventGetippt', typ: 'silvester' }, { art: 'zurueck' }])
    expect(z.entwurf.schritt).toBe('event')
  })

  it('verwirft die alte Zusatzantwort beim Wechsel des Events', () => {
    const z = spiele([
      { art: 'eventGetippt', typ: 'geburtstag' },
      { art: 'zusatzGewaehlt', event: { typ: 'geburtstag', alter: '46+' } },
      { art: 'zurueck' },
      { art: 'zurueck' },
      { art: 'eventGetippt', typ: 'firma' },
    ])
    expect(z.entwurf.event).toBeNull()
  })

  it('startet erst ab 2 Spielern und nimmt höchstens 10', () => {
    const basis = spiele([
      { art: 'eventGetippt', typ: 'barhopping' },
      { art: 'derbheitGewaehlt', derbheit: 'harmlos' },
      { art: 'nameDazu', name: 'Alex' },
    ])
    expect(kannStarten(basis.entwurf)).toBe(false)
    expect(spiele([{ art: 'abendStarten', ids: ['a'], jetzt: JETZT }], basis).abend).toBeNull()

    const voll = spiele(
      Array.from({ length: 15 }, (_, i) => ({ art: 'nameDazu' as const, name: `P${i}` })),
      basis,
    )
    expect(voll.entwurf.namen).toHaveLength(10)
    expect(kannStarten(voll.entwurf)).toBe(true)
  })

  it('startet ohne gewähltes Event nicht', () => {
    const z = spiele([
      { art: 'nameDazu', name: 'Alex' },
      { art: 'nameDazu', name: 'Kim' },
      { art: 'abendStarten', ids: ['a', 'b'], jetzt: JETZT },
    ])
    expect(z.abend).toBeNull()
  })
})

describe('Laufender Abend', () => {
  it('übernimmt Event, Derbheit und Spieler', () => {
    expect(laufenderAbend().abend).toEqual({
      event: { typ: 'silvester' },
      derbheit: 'frech',
      spieler: [
        { id: 's0', name: 'Alex', pausiert: false },
        { id: 's1', name: 'Kim', pausiert: false },
        { id: 's2', name: 'Toni', pausiert: false },
      ],
      runden: [],
      entwurf: null,
      ansicht: { art: 'start' },
      begonnen: JETZT,
      beendet: null,
    })
  })

  it('trägt Spieler nach, aber keine doppelten Namen', () => {
    const z = spiele(
      [
        { art: 'spielerDazu', id: 'x', name: ' Robin ' },
        { art: 'spielerDazu', id: 'y', name: 'ROBIN' },
      ],
      laufenderAbend(),
    )
    expect(z.abend?.spieler.map((s) => s.name)).toEqual(['Alex', 'Kim', 'Toni', 'Robin'])
  })

  it('pausiert Spieler, lässt aber immer 2 übrig', () => {
    const z = spiele(
      [
        { art: 'spielerPausiert', id: 's0', pausiert: true },
        { art: 'spielerPausiert', id: 's1', pausiert: true },
      ],
      laufenderAbend(),
    )
    expect(z.abend?.spieler.map((s) => s.pausiert)).toEqual([true, false, false])
    const zurueck = spiele([{ art: 'spielerPausiert', id: 's0', pausiert: false }], z)
    expect(zurueck.abend?.spieler.every((s) => !s.pausiert)).toBe(true)
  })

  it('holt niemanden zurück, wenn schon 10 mitspielen', () => {
    const zehn = laufenderAbend(Array.from({ length: 10 }, (_, i) => `P${i}`))
    const z = spiele(
      [
        { art: 'spielerPausiert', id: 's0', pausiert: true },
        { art: 'spielerDazu', id: 'neu', name: 'Robin' },
        { art: 'spielerPausiert', id: 's0', pausiert: false },
      ],
      zehn,
    )
    expect(z.abend?.spieler).toHaveLength(11)
    expect(z.abend?.spieler[0]?.pausiert).toBe(true)
  })

  it('benennt um, auch in andere Groß- und Kleinschreibung, aber nie doppelt', () => {
    const z = spiele(
      [
        { art: 'spielerUmbenannt', id: 's0', name: 'ALEX' },
        { art: 'spielerUmbenannt', id: 's1', name: 'toni' },
      ],
      laufenderAbend(),
    )
    expect(z.abend?.spieler.map((s) => s.name)).toEqual(['ALEX', 'Kim', 'Toni'])
  })

  it('ändert die Derbheit', () => {
    const z = spiele([{ art: 'derbheitGeaendert', derbheit: 'derb' }], laufenderAbend())
    expect(z.abend?.derbheit).toBe('derb')
  })

  it('friert den Abend nach dem Ende ein und lässt ihn wieder öffnen', () => {
    const ende = spiele([{ art: 'abendBeenden', jetzt: JETZT + 1 }], laufenderAbend())
    expect(ende.abend?.beendet).toBe(JETZT + 1)
    expect(spiele([{ art: 'derbheitGeaendert', derbheit: 'derb' }], ende)).toBe(ende)
    expect(spiele([{ art: 'weiterspielen' }], ende).abend?.beendet).toBeNull()
  })

  it('löscht den Abend erst nach dem Ende und merkt sich die Namen', () => {
    const laeuft = laufenderAbend()
    expect(spiele([{ art: 'neuerAbend' }], laeuft)).toBe(laeuft)
    const neu = spiele(
      [{ art: 'abendBeenden', jetzt: JETZT }, { art: 'neuerAbend' }],
      laeuft,
    )
    expect(neu.abend).toBeNull()
    expect(neu.entwurf).toEqual({
      ...startZustand().entwurf,
      namen: ['Alex', 'Kim', 'Toni'],
    })
  })
})
