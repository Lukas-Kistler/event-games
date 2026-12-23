import { describe, expect, it } from 'vitest'
import { alsUhrzeit, letzterZeitpunkt, naechsterZeitpunkt } from '../src/logik/zeit'

const am = (tag: number, h: number, m = 0) => new Date(2026, 11, tag, h, m).getTime()

describe('Uhrzeiten über Mitternacht', () => {
  it('nimmt den nächsten passenden Zeitpunkt', () => {
    expect(naechsterZeitpunkt('23:50', am(31, 22))).toBe(am(31, 23, 50))
    expect(naechsterZeitpunkt('00:10', am(31, 22))).toBe(am(32, 0, 10))
    expect(naechsterZeitpunkt('00:10', am(31, 22)) - naechsterZeitpunkt('23:50', am(31, 22))).toBe(
      20 * 60_000,
    )
  })

  it('zählt die laufende Minute noch als jetzt', () => {
    expect(naechsterZeitpunkt('22:00', am(31, 22) + 40_000)).toBe(am(31, 22))
    expect(naechsterZeitpunkt('21:59', am(31, 22))).toBe(am(32, 21, 59))
  })

  it('findet beim Korrigieren den letzten passenden Zeitpunkt', () => {
    expect(letzterZeitpunkt('23:55', am(32, 0, 5))).toBe(am(31, 23, 55))
    expect(letzterZeitpunkt('00:05', am(32, 0, 5))).toBe(am(32, 0, 5))
  })

  it('schreibt Uhrzeiten zweistellig', () => {
    expect(alsUhrzeit(am(31, 9, 5))).toBe('09:05')
  })
})
