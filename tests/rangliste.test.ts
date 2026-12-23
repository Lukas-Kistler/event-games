import { describe, expect, it } from 'vitest'
import { rangliste, sieger } from '../src/logik/rangliste'
import type { Punkte } from '../src/logik/typen'

const spieler = ['a', 'b', 'c'].map((id) => ({ id, name: id, pausiert: false }))
const punkte = (...paare: [string, number][]): Punkte[] =>
  paare.map(([spielerId, p]) => ({ spielerId, punkte: p }))

describe('Rangliste', () => {
  it('zählt zusammen und sortiert', () => {
    const r = rangliste(spieler, punkte(['c', 2], ['b', 1], ['c', 3]))
    expect(r.map((e) => [e.platz, e.spieler.id, e.punkte])).toEqual([
      [1, 'c', 5],
      [2, 'b', 1],
      [3, 'a', 0],
    ])
  })

  it('teilt den Platz bei Gleichstand', () => {
    const r = rangliste(spieler, punkte(['b', 3], ['a', 3], ['c', 1]))
    expect(r.map((e) => e.platz)).toEqual([1, 1, 3])
    expect(sieger(r).map((s) => s.id)).toEqual(['a', 'b'])
  })

  it('kennt ohne Punkte keinen Sieger', () => {
    expect(sieger(rangliste(spieler, []))).toEqual([])
  })

  it('behält pausierte Spieler mit ihren Punkten', () => {
    const mitPause = spieler.map((s) => ({ ...s, pausiert: s.id === 'a' }))
    const r = rangliste(mitPause, punkte(['a', 5]))
    expect(r[0]).toMatchObject({ platz: 1, punkte: 5, spieler: { id: 'a', pausiert: true } })
  })
})
