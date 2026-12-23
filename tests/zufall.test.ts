import { describe, expect, it } from 'vitest'
import { ausSaat, mische, ziehe } from '../src/logik/zufall'

describe('Zufall', () => {
  it('ist mit derselben Startzahl gleich, mit einer anderen verschieden', () => {
    const zahlen = Array.from({ length: 30 }, (_, i) => i)
    expect(mische(zahlen, ausSaat(1))).toEqual(mische(zahlen, ausSaat(1)))
    expect(mische(zahlen, ausSaat(1))).not.toEqual(mische(zahlen, ausSaat(2)))
    expect([...mische(zahlen, ausSaat(3))].sort((a, b) => a - b)).toEqual(zahlen)
  })

  it('bringt jeden Eintrag etwa gleich oft nach vorn', () => {
    const treffer = [0, 0, 0, 0]
    for (let s = 0; s < 4000; s++) treffer[mische([0, 1, 2, 3], ausSaat(s))[0]!]!++
    for (const t of treffer) expect(Math.abs(t - 1000)).toBeLessThan(150)
  })

  it('zieht aus jeder Derbheit etwas, ohne Doppelte', () => {
    const vorrat = [
      ...Array.from({ length: 30 }, (_, i) => ({ text: `h${i}`, derbheit: 'harmlos' as const })),
      ...Array.from({ length: 4 }, (_, i) => ({ text: `d${i}`, derbheit: 'derb' as const })),
    ]
    const gezogen = ziehe(vorrat, 12, ausSaat(5))
    expect(new Set(gezogen).size).toBe(12)
    expect(gezogen.filter((g) => g.derbheit === 'derb')).toHaveLength(4)
    expect(ziehe(vorrat, 100, ausSaat(5))).toHaveLength(34)
  })
})
