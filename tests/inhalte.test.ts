import { describe, expect, it } from 'vitest'
import { BINGO } from '../src/inhalte/bingo'
import { EINSAETZE } from '../src/inhalte/einsaetze'
import { textVorrat } from '../src/inhalte/themen'
import type { NachDerbheit, NachThema, Thema } from '../src/inhalte/themen'
import type { EventTyp, EventWahl } from '../src/logik/typen'

const GRUNDTHEMEN: EventTyp[] = ['geburtstag', 'barhopping', 'firma', 'silvester']
const ZUSAETZE = Object.keys(BINGO).filter((t) => t.includes(':')) as Thema[]
const EVENTS: EventWahl[] = [
  { typ: 'geburtstag', alter: '18-25' },
  { typ: 'geburtstag', alter: '26-45' },
  { typ: 'geburtstag', alter: '46+' },
  { typ: 'firma', art: 'feier' },
  { typ: 'firma', art: 'arbeitstag' },
  { typ: 'barhopping' },
  { typ: 'silvester' },
]

const anzahl = <T>(n: NachDerbheit<T>) => n.harmlos.length + n.frech.length + n.derb.length
const alle = <T>(n: NachThema<T>) =>
  Object.values(n).flatMap((d) => [...d.harmlos, ...d.frech, ...d.derb])

describe('Bingo-Einträge', () => {
  it.each(GRUNDTHEMEN)('%s hat mindestens 40, davon 24 harmlose', (thema) => {
    expect(anzahl(BINGO[thema])).toBeGreaterThanOrEqual(40)
    expect(BINGO[thema].harmlos.length).toBeGreaterThanOrEqual(24)
  })

  it.each(ZUSAETZE)('%s hat mindestens 10 eigene', (thema) => {
    expect(anzahl(BINGO[thema])).toBeGreaterThanOrEqual(10)
  })

  it('passen auf die Karte', () => {
    const zuLang = alle(BINGO).filter((t) => t.length > 42)
    expect(zuLang).toEqual([])
    const breiteWoerter = alle(BINGO).filter((t) => t.split(/[\s-]/).some((w) => w.length > 19))
    expect(breiteWoerter).toEqual([])
  })

  it.each(EVENTS)('kommen bei $typ $alter$art nicht doppelt vor', (event) => {
    const texte = textVorrat(BINGO, event, 'derb').map((v) => v.text.toLowerCase())
    expect(texte.filter((t, i) => texte.indexOf(t) !== i)).toEqual([])
  })
})

describe('Derbheit', () => {
  it('derb enthält alles, harmlos nur Harmloses', () => {
    const stufen = (d: 'harmlos' | 'frech' | 'derb') =>
      new Set(textVorrat(BINGO, { typ: 'silvester' }, d).map((v) => v.derbheit))
    expect([...stufen('harmlos')]).toEqual(['harmlos'])
    expect([...stufen('frech')]).toEqual(['harmlos', 'frech'])
    expect([...stufen('derb')]).toEqual(['harmlos', 'frech', 'derb'])
  })
})

it('gibt 15 Einsätze', () => {
  expect(anzahl(EINSAETZE)).toBeGreaterThanOrEqual(15)
})
