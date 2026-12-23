import { expect, it } from 'vitest'
import { fotoIds, fotoLinien, fotoPunkte, fotoSieger } from '../src/logik/foto'
import type { FotoRunde } from '../src/logik/typen'
import type { Aktion } from '../src/logik/zustand'
import { JETZT, laufenderAbend, spiele } from './hilfe'

const EINTRAEGE = Array.from({ length: 11 }, (_, i) => `Ding ${i}`)

const starte = (eintraege = EINTRAEGE) =>
  spiele(
    [
      { art: 'spielVorbereiten', entwurf: { art: 'foto', eintraege, limit: 30, einsatz: '' } },
      { art: 'rundeStarten', id: 'f', saat: 1, jetzt: JETZT },
    ],
    laufenderAbend(),
  )
const start = starte()
const runde = (z = start) => z.abend!.runden[0] as FotoRunde
const finde = (feld: number, spielerId: string, fotoId: string | null = null): Aktion => ({
  art: 'fotoGefunden',
  id: 'f',
  fund: { feld: runde().felder[feld]!, spielerId, fotoId },
})

it('legt 9 verschiedene Dinge aus und braucht mindestens 9', () => {
  expect(new Set(runde().felder).size).toBe(9)
  expect(starte(EINTRAEGE.slice(0, 8)).abend!.runden).toEqual([])
})

it('gibt 1 Punkt je Fund und 2 extra für jede volle Reihe', () => {
  const reihe = [finde(0, 's0'), finde(1, 's0'), finde(2, 's1')]
  const z = spiele(reihe, start)
  expect(fotoLinien(runde(z))).toEqual([[0, 1, 2]])
  expect(fotoPunkte(runde(z))).toEqual([
    { spielerId: 's1', punkte: 3 },
    { spielerId: 's0', punkte: 2 },
  ])
  expect(fotoSieger(runde(z))).toEqual(['s1'])
  // Feld 4 schließt zwei Diagonalen auf einmal.
  const doppelt = spiele([0, 8, 2, 6, 4].map((f) => finde(f, f === 4 ? 's2' : 's0')), start)
  expect(fotoPunkte(runde(doppelt))[0]).toEqual({ spielerId: 's2', punkte: 5 })
})

it('zählt jedes Ding nur einmal und kann Funde löschen', () => {
  const einer = spiele([finde(3, 's0'), finde(3, 's1')], start)
  expect(runde(einer).funde).toHaveLength(1)
  expect(fotoPunkte(runde(einer))).toEqual([{ spielerId: 's0', punkte: 1 }])
  const weg = spiele([{ art: 'fotoZurueck', id: 'f', feld: runde().felder[3]! }], einer)
  expect(runde(weg)).toEqual(runde())
  expect(fotoSieger(runde(weg))).toEqual([])
})

it('nennt nur Fotos, die noch gebraucht werden', () => {
  const z = spiele([finde(0, 's0', 'foto-a'), finde(1, 's0'), finde(2, 's0', 'foto-b')], start)
  expect(fotoIds(z.abend)).toEqual(['foto-a', 'foto-b'])
  expect(fotoIds(null)).toEqual([])
  const weg = spiele([{ art: 'fotoZurueck', id: 'f', feld: runde().felder[0]! }], z)
  expect(fotoIds(weg.abend)).toEqual(['foto-b'])
})
