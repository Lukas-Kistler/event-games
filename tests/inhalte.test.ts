import { describe, expect, it } from 'vitest'
import { AUFGABEN } from '../src/inhalte/aufgaben'
import { BINGO } from '../src/inhalte/bingo'
import { EINSAETZE } from '../src/inhalte/einsaetze'
import { FOTODINGE } from '../src/inhalte/fotodinge'
import { MUTPROBEN } from '../src/inhalte/mutproben'
import { PROGNOSEN } from '../src/inhalte/prognosen'
import { EVENTS as EVENTNAMEN } from '../src/inhalte/texte'
import { textVorrat } from '../src/inhalte/themen'
import { WOERTER } from '../src/inhalte/woerter'
import type { NachDerbheit, NachThema, Thema } from '../src/inhalte/themen'
import { MAX_AUFGABE } from '../src/logik/aufgaben'
import { MAX_MUTPROBE } from '../src/logik/odds'
import { MAX_FRAGE, typDerFrage } from '../src/logik/prognose'
import type { EventTyp, EventWahl } from '../src/logik/typen'

const GRUNDTHEMEN: EventTyp[] = Object.keys(EVENTNAMEN) as EventTyp[]
const ZUSAETZE = Object.keys(BINGO).filter((t) => t.includes(':')) as Thema[]
const EVENTS: EventWahl[] = [
  { typ: 'geburtstag', alter: '18-25' },
  { typ: 'geburtstag', alter: '26-45' },
  { typ: 'geburtstag', alter: '46+' },
  { typ: 'firma', art: 'feier' },
  { typ: 'firma', art: 'arbeitstag' },
  { typ: 'hochzeit' },
  { typ: 'barhopping' },
  { typ: 'freunde' },
  { typ: 'silvester' },
]

const anzahl = <T>(n: NachDerbheit<T>) => n.harmlos.length + n.frech.length + n.derb.length
const texteVon = <T>(d: NachDerbheit<T>) => [...d.harmlos, ...d.frech, ...d.derb]
const alle = <T>(n: NachThema<T>) => Object.values(n).flatMap(texteVon)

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

describe('Prognosen', () => {
  const arten = (t: Thema) => new Set(texteVon(PROGNOSEN[t]).map(typDerFrage))

  it.each(GRUNDTHEMEN)('%s hat mindestens 20, davon 12 harmlose, beide Arten', (thema) => {
    expect(anzahl(PROGNOSEN[thema])).toBeGreaterThanOrEqual(20)
    expect(PROGNOSEN[thema].harmlos.length).toBeGreaterThanOrEqual(12)
    expect(arten(thema).size).toBe(2)
  })

  it.each(ZUSAETZE)('%s hat mindestens 5 eigene, beide Arten', (thema) => {
    expect(anzahl(PROGNOSEN[thema])).toBeGreaterThanOrEqual(5)
    expect(arten(thema).size).toBe(2)
  })

  it('sind Fragen und nicht zu lang', () => {
    expect(alle(PROGNOSEN).filter((t) => t.length > MAX_FRAGE || !/\?“?$/.test(t))).toEqual([])
  })

  it.each(EVENTS)('kommen bei $typ $alter$art nicht doppelt vor', (event) => {
    const texte = textVorrat(PROGNOSEN, event, 'derb').map((v) => v.text)
    expect(new Set(texte).size).toBe(texte.length)
  })
})

it('gibt je 30 verschiedene Wörter in jeder Stufe', () => {
  for (const woerter of Object.values(WOERTER)) expect(woerter.length).toBeGreaterThanOrEqual(30)
  const texte = Object.values(WOERTER).flat()
  expect(new Set(texte).size).toBe(texte.length)
  expect(texte.filter((t) => t.length > 20)).toEqual([])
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

it('gibt mindestens 40 Mutproben, die in den Satz passen', () => {
  const texte = texteVon(MUTPROBEN)
  expect(texte.length).toBeGreaterThanOrEqual(40)
  expect(new Set(texte).size).toBe(texte.length)
  expect(texte.filter((t) => t.length > MAX_MUTPROBE || /[?.!]$/.test(t))).toEqual([])
})

it.each(GRUNDTHEMEN)('hat für %s genug Aufgaben und Fotodinge', (typ) => {
  const aufgaben = [AUFGABEN.alle, AUFGABEN[typ]].flatMap(texteVon)
  expect(new Set(aufgaben).size).toBe(aufgaben.length)
  expect(aufgaben.filter((t) => t.length > MAX_AUFGABE)).toEqual([])
  // Zu zehnt bekommt jeder eine, auch wenn nur Harmloses erlaubt ist.
  expect(AUFGABEN.alle.harmlos.length + AUFGABEN[typ].harmlos.length).toBeGreaterThan(10)

  const dinge = [...FOTODINGE.alle, ...FOTODINGE[typ]]
  expect(new Set(dinge).size).toBe(dinge.length)
  expect(dinge.length).toBeGreaterThanOrEqual(27)
  expect(dinge.filter((t) => t.length > 32)).toEqual([])
})
