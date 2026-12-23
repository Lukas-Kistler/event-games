import { describe, expect, it } from 'vitest'
import {
  FELDER,
  LINIEN,
  bingoPunkte,
  bingoStand,
  gewinner,
  verteile,
  volleLinien,
} from '../src/logik/bingo'
import { punkteDesAbends } from '../src/logik/runden'
import type { AppZustand, BingoRunde } from '../src/logik/typen'
import { MINUTE, alsUhrzeit } from '../src/logik/zeit'
import type { Aktion } from '../src/logik/zustand'
import { ausSaat } from '../src/logik/zufall'
import { JETZT, laufenderAbend, spiele } from './hilfe'

const vorrat = Array.from({ length: 40 }, (_, i) => ({
  text: `Eintrag ${i}`,
  derbheit: 'harmlos' as const,
}))
const vorbereiten: Aktion = {
  art: 'spielVorbereiten',
  spiel: 'bingo',
  vorrat,
  saat: 1,
  jetzt: JETZT,
}
const starten: Aktion = { art: 'rundeStarten', id: 'r1', saat: 2, jetzt: JETZT }

const runde = (z: AppZustand) => z.abend!.runden[0] as BingoRunde
const entwurf = (z: AppZustand) => {
  const e = z.abend!.entwurf
  if (e?.art !== 'bingo') throw new Error('kein Bingo-Entwurf')
  return e
}
const tippe = (z: AppZustand, eintraege: string[], jetzt = JETZT) =>
  spiele(
    eintraege.map((eintrag): Aktion => ({ art: 'bingoGetippt', id: 'r1', eintrag, jetzt })),
    z,
  )

describe('Bingo erkennen', () => {
  const felder = Array.from({ length: FELDER }, (_, i) => `f${i}`)

  it('kennt 4 Reihen, 4 Spalten und 2 Diagonalen', () => {
    expect(LINIEN).toHaveLength(10)
    expect(LINIEN).toContainEqual([4, 5, 6, 7])
    expect(LINIEN).toContainEqual([2, 6, 10, 14])
    expect(LINIEN).toContainEqual([0, 5, 10, 15])
    expect(LINIEN).toContainEqual([3, 6, 9, 12])
  })

  it.each(LINIEN.map((l) => [l]))('erkennt %j, aber nicht mit 3 Feldern', (linie) => {
    const texte = linie.map((i) => felder[i]!)
    expect(volleLinien(felder, new Set(texte))).toEqual([linie])
    expect(volleLinien(felder, new Set(texte.slice(1)))).toEqual([])
  })
})

describe('Karten verteilen', () => {
  it('gibt jedem 16 verschiedene Einträge', () => {
    const eintraege = vorrat.slice(0, 24).map((v) => v.text)
    for (let saat = 0; saat < 50; saat++) {
      for (const karte of verteile(eintraege, ['a', 'b', 'c'], ausSaat(saat))) {
        expect(new Set(karte.felder).size).toBe(FELDER)
        expect(karte.felder.every((f) => eintraege.includes(f))).toBe(true)
      }
    }
  })

  it('mischt für jeden anders, auch bei genau 16 Einträgen', () => {
    const [a, b] = verteile(vorrat.slice(0, 16).map((v) => v.text), ['a', 'b'], ausSaat(1))
    expect(a!.felder).not.toEqual(b!.felder)
  })
})

describe('Einträge vorbereiten', () => {
  const start = spiele([vorbereiten], laufenderAbend())

  it('schlägt 24 verschiedene Einträge vor', () => {
    expect(new Set(entwurf(start).eintraege).size).toBe(24)
  })

  it('ergänzt, ändert, löscht und würfelt, ohne Doppelte zuzulassen', () => {
    const [erster, zweiter] = entwurf(start).eintraege as [string, string]
    const z = spiele(
      [
        { art: 'bingoEintragDazu', text: '  Toni   lacht ' },
        { art: 'bingoEintragDazu', text: 'toni lacht' },
        { art: 'bingoEintragGeaendert', alt: erster, neu: zweiter },
        { art: 'bingoEintragGeaendert', alt: erster, neu: 'Neu' },
        { art: 'bingoEintragWeg', text: zweiter },
      ],
      start,
    )
    expect(entwurf(z).eintraege.slice(0, 2)).toEqual(['Toni lacht', 'Neu'])
    expect(entwurf(z).eintraege).toHaveLength(24)
    expect(entwurf(z).eintraege).not.toContain(zweiter)

    const gewuerfelt = spiele(
      [{ art: 'bingoGewuerfelt', text: 'Neu', vorrat, saat: 9 }],
      z,
    )
    expect(entwurf(gewuerfelt).eintraege).not.toContain('Neu')
    expect(new Set(entwurf(gewuerfelt).eintraege).size).toBe(24)
  })

  it('startet nicht mit weniger als 16 Einträgen', () => {
    const weg = entwurf(start).eintraege.slice(0, 9)
    const z = spiele(
      [...weg.map((text): Aktion => ({ art: 'bingoEintragWeg', text })), starten],
      start,
    )
    expect(entwurf(z).eintraege).toHaveLength(15)
    expect(z.abend!.runden).toEqual([])
  })

  it('behält den Entwurf, wenn man zwischendurch zurückgeht', () => {
    const z = spiele(
      [{ art: 'bingoEintragDazu', text: 'Meins' }, { art: 'zurueck' }, { ...vorbereiten, saat: 77 }],
      start,
    )
    expect(entwurf(z).eintraege[0]).toBe('Meins')
  })
})

describe('Jeder eine eigene Karte', () => {
  const start = spiele([vorbereiten, starten], laufenderAbend())
  const linie = (z: AppZustand, karte: number, nr: number) =>
    LINIEN[nr]!.map((f) => runde(z).karten[karte]!.felder[f]!)

  it('gibt nur aktiven Spielern eine Karte', () => {
    const z = spiele(
      [{ art: 'spielerPausiert', id: 's1', pausiert: true }, vorbereiten, starten],
      laufenderAbend(),
    )
    expect(runde(z).karten.map((k) => k.spielerId)).toEqual(['s0', 's2'])
  })

  it('gibt dem ersten Bingo 5 Punkte', () => {
    const z = tippe(start, linie(start, 1, 0))
    expect(gewinner(runde(z))).toContain('s1')
    expect(punkteDesAbends(z.abend!)).toContainEqual({ spielerId: 's1', punkte: 5 })
  })

  it('nimmt Bingo und Punkte zurück, wenn man die Markierung löscht', () => {
    const felder = linie(start, 0, 0)
    const z = spiele([{ art: 'bingoWeiter', id: 'r1' }], tippe(start, felder))
    const zurueck = tippe(z, [felder[3]!])
    expect(gewinner(runde(zurueck))).toEqual([])
    expect(punkteDesAbends(zurueck.abend!)).toEqual([])
    expect(runde(zurueck).weiter).toBe(false)
  })

  it('lässt bei Gleichstand alle gewinnen und spätere Bingos nicht mehr', () => {
    const r: BingoRunde = {
      ...runde(start),
      karten: [
        { spielerId: 'a', felder: Array.from({ length: 16 }, (_, i) => `x${i}`) },
        // Teilt nur das letzte Feld der ersten Reihe mit a
        { spielerId: 'b', felder: Array.from({ length: 16 }, (_, i) => (i === 0 ? 'x3' : `y${i}`)) },
        { spielerId: 'c', felder: Array.from({ length: 16 }, (_, i) => `z${i}`) },
      ],
      markiert: ['x0', 'x1', 'x2', 'y1', 'y2', 'y3', 'x3', 'z0', 'z1', 'z2', 'z3'].map(
        (eintrag) => ({ eintrag, zeit: JETZT }),
      ),
    }
    expect(gewinner(r)).toEqual(['a', 'b'])
    expect(bingoPunkte(r).map((p) => p.punkte)).toEqual([5, 5])
  })

  it('ändert nach dem Ende nichts mehr, bis die Runde wieder offen ist', () => {
    const ende = spiele([{ art: 'rundeBeenden', id: 'r1', jetzt: JETZT }], start)
    const eintrag = runde(start).eintraege[0]!
    expect(runde(tippe(ende, [eintrag])).markiert).toEqual([])
    const offen = spiele([{ art: 'rundeWiederOeffnen', id: 'r1' }], ende)
    expect(runde(tippe(offen, [eintrag])).markiert).toHaveLength(1)
  })
})

describe('Eine Karte für alle', () => {
  const ende = JETZT + 60 * MINUTE
  const start = spiele(
    [
      vorbereiten,
      {
        art: 'entwurfGeaendert',
        neu: { modus: 'gemeinsam', linien: 2, ende: alsUhrzeit(ende) },
      },
      starten,
    ],
    laufenderAbend(),
  )
  const felder = runde(start).karten[0]!.felder
  const zweiReihen = felder.slice(0, 8)

  it('verteilt genau eine Karte', () => {
    expect(runde(start).karten).toHaveLength(1)
    expect(runde(start).ziel).toEqual({ linien: 2, ende, teilnehmer: ['s0', 's1', 's2'] })
  })

  it('gibt jedem 3 Punkte, wenn das Ziel rechtzeitig erreicht ist', () => {
    const eine = tippe(start, zweiReihen.slice(0, 4), ende)
    expect(bingoStand(runde(eine), ende)).toBe('offen')
    const beide = tippe(eine, zweiReihen.slice(4), ende)
    expect(bingoStand(runde(beide), ende + MINUTE)).toBe('geschafft')
    expect(punkteDesAbends(beide.abend!).map((p) => p.punkte)).toEqual([3, 3, 3])
  })

  it('zählt nichts, was nach dem Ende passiert', () => {
    const z = tippe(start, zweiReihen, ende + 1)
    expect(bingoStand(runde(z), ende + 1)).toBe('verpasst')
    expect(punkteDesAbends(z.abend!)).toEqual([])
  })
})

it('verwirft eine Runde samt Punkten', () => {
  const z = spiele([vorbereiten, starten, { art: 'rundeVerwerfen', id: 'r1' }], laufenderAbend())
  expect(z.abend).toMatchObject({ runden: [], ansicht: { art: 'start' } })
})
