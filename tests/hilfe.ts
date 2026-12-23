import type { Aktion } from '../src/logik/zustand'
import { reduziere, startZustand } from '../src/logik/zustand'
import type { AppZustand } from '../src/logik/typen'

export function spiele(aktionen: Aktion[], von: AppZustand = startZustand()): AppZustand {
  return aktionen.reduce(reduziere, von)
}

export const JETZT = Date.UTC(2026, 11, 31, 20, 0)

/** Ein laufender Silvesterabend mit ausgedachten Namen; IDs sind s0, s1, … */
export function laufenderAbend(namen = ['Alex', 'Kim', 'Toni']): AppZustand {
  return spiele([
    { art: 'eventGetippt', typ: 'silvester' },
    { art: 'derbheitGewaehlt', derbheit: 'frech' },
    ...namen.map((name): Aktion => ({ art: 'nameDazu', name })),
    { art: 'abendStarten', ids: namen.map((_, i) => `s${i}`), jetzt: JETZT },
  ])
}
