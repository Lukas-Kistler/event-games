import { describe, expect, it } from 'vitest'
import {
  alsFrage,
  naechsterTipper,
  neuerPrognoseEntwurf,
  offenePrognosen,
  ohneTipp,
  treffer,
  typDerFrage,
} from '../src/logik/prognose'
import { punkteDesAbends } from '../src/logik/runden'
import type { AppZustand, PrognoseEntwurf, PrognoseRunde, PrognoseTyp, Tipp } from '../src/logik/typen'
import { MINUTE } from '../src/logik/zeit'
import type { Aktion } from '../src/logik/zustand'
import { laufenderAbend, spiele } from './hilfe'

/** Ortszeit in der Silvesternacht, Stunden ab 24 sind schon der 1. Januar. */
const um = (h: number, m = 0, s = 0) => new Date(2026, 11, 31, h, m, s).getTime()
const START = um(22)

type Neu = { typ?: PrognoseTyp; frage?: string; ende?: string }

function starte({ typ = 'uhrzeit', frage = 'Wann singt jemand?', ende = '' }: Neu = {}, von = laufenderAbend()): AppZustand {
  const entwurf: PrognoseEntwurf = {
    art: 'prognose',
    fragen: [{ text: frage, typ }],
    ende,
    einsatz: '',
  }
  return spiele(
    [
      { art: 'spielVorbereiten', entwurf },
      { art: 'rundeStarten', id: 'p1', saat: 1, jetzt: START },
    ],
    von,
  )
}
const runde = (z: AppZustand) => z.abend!.runden.at(-1) as PrognoseRunde
const tippe = (z: AppZustand, ...tipps: Tipp[]) =>
  spiele(
    tipps.map((tipp, i): Aktion => ({ art: 'prognoseGetippt', id: 'p1', spielerId: `s${i}`, tipp })),
    z,
  )
const loese = (z: AppZustand, ergebnis: Tipp) =>
  spiele([{ art: 'prognoseAufgeloest', id: 'p1', ergebnis, jetzt: um(26) }], z)
const punkte = (z: AppZustand) => punkteDesAbends(z.abend!).map((p) => [p.spielerId, p.punkte])

describe('Ja oder Nein', () => {
  const getippt = tippe(starte({ typ: 'jaNein', frage: 'Rede?' }), 'ja', 'nie', 'ja')

  it('gibt für richtige Tipps 2 Punkte', () => {
    expect(punkte(loese(getippt, 'ja'))).toEqual([['s0', 2], ['s2', 2]])
    expect(punkte(loese(getippt, 'nie'))).toEqual([['s1', 2]])
  })

  it('nimmt keine Uhrzeit an', () => {
    expect(runde(tippe(starte({ typ: 'jaNein' }), um(23))).tipps).toEqual([])
    expect(runde(loese(getippt, um(23))).ergebnis).toBeNull()
  })
})

describe('Uhrzeit', () => {
  it('gibt dem nächsten Tipp 3 Punkte, auch über Mitternacht', () => {
    // 23:50 ist von 00:05 weiter weg als 00:10, obwohl die Uhr anders aussieht.
    const z = tippe(starte(), um(23, 50), um(24, 10), um(22, 30))
    expect(punkte(loese(z, um(24, 5)))).toEqual([['s1', 3]])
    expect(punkte(loese(z, um(23, 55)))).toEqual([['s0', 3]])
  })

  it('gibt bei Gleichstand allen Punkte und zählt nur ganze Minuten', () => {
    const z = tippe(starte(), um(23, 50), um(24, 10), 'nie')
    expect(punkte(loese(z, um(24, 0, 40)))).toEqual([['s0', 3], ['s1', 3]])
  })

  it('belohnt „passiert nicht“ nur, wenn es nicht passiert', () => {
    const z = tippe(starte(), um(23), 'nie', 'nie')
    expect(punkte(loese(z, 'nie'))).toEqual([['s1', 3], ['s2', 3]])
    expect(punkte(loese(z, um(25)))).toEqual([['s0', 3]])
  })

  it('gibt keine Punkte, wenn niemand richtig liegen kann', () => {
    expect(punkte(loese(tippe(starte(), um(23), um(23), um(24)), 'nie'))).toEqual([])
    expect(punkte(loese(tippe(starte(), 'nie', 'nie', 'nie'), um(23)))).toEqual([])
  })

  it('beachtet Anfang und Ende', () => {
    const z = starte({ ende: '00:30' })
    expect(runde(z).ende).toBe(um(24, 30))
    expect(runde(tippe(z, um(24, 31))).tipps).toEqual([])
    const getippt = tippe(z, um(24, 30), 'nie', 'nie')
    expect(runde(loese(getippt, um(24, 31))).ergebnis).toBeNull()
    expect(runde(loese(getippt, um(21, 59))).ergebnis).toBeNull()
    expect(treffer(runde(loese(getippt, um(24, 30, 59))))).toEqual(['s0'])
  })
})

describe('Ablauf', () => {
  it('sperrt Tipps und löst erst auf, wenn alle getippt haben', () => {
    const z = tippe(starte(), um(23), 'nie')
    expect(ohneTipp(runde(z))).toEqual(['s2'])
    expect(runde(loese(z, 'nie')).ergebnis).toBeNull()
    expect(runde(tippe(z, um(24))).tipps[0]!.tipp).toBe(um(23))
  })

  it('lässt jemanden aus, aber nie alle', () => {
    const ohne = (n: number): Aktion => ({ art: 'prognoseOhne', id: 'p1', spielerId: `s${n}` })
    const z = spiele([ohne(0), ohne(1), ohne(2)], starte())
    expect(runde(z).teilnehmer).toEqual(['s2'])
  })

  it('fragt pausierte Spieler nicht', () => {
    const abend = spiele([{ art: 'spielerPausiert', id: 's1', pausiert: true }], laufenderAbend())
    expect(runde(starte({}, abend)).teilnehmer).toEqual(['s0', 's2'])
  })

  it('nimmt eine Auflösung samt Punkten zurück und behält die Tipps', () => {
    const geloest = loese(tippe(starte(), um(23), 'nie', 'nie'), 'nie')
    const offen = spiele([{ art: 'rundeWiederOeffnen', id: 'p1' }], geloest)
    expect(punkte(offen)).toEqual([])
    expect(runde(offen)).toMatchObject({ ergebnis: null, beendet: null })
    expect(punkte(loese(offen, um(23, 0, 30)))).toEqual([['s0', 3]])
  })

  it('erlaubt mehrere offene Prognosen und mischt sie nicht', () => {
    const zwei = spiele(
      [
        { art: 'spielVorbereiten', entwurf: { art: 'prognose', fragen: [{ typ: 'jaNein', text: 'B?' }], ende: '', einsatz: '' } },
        { art: 'rundeStarten', id: 'p2', saat: 1, jetzt: START + MINUTE },
      ],
      starte(),
    )
    const z = tippe(zwei, um(23))
    expect(z.abend!.runden.map((r) => (r as PrognoseRunde).tipps.length)).toEqual([1, 0])
  })

  it('macht aus mehreren Fragen mehrere Runden, die einzeln aufgelöst werden', () => {
    const fragen = [alsFrage('Wann A?'), alsFrage('B?'), alsFrage('C?')]
    const entwurf: PrognoseEntwurf = { art: 'prognose', fragen, ende: '', einsatz: 'X' }
    let z = spiele(
      [
        { art: 'spielVorbereiten', entwurf },
        { art: 'rundeStarten', id: 'p1', saat: 1, jetzt: START },
      ],
      laufenderAbend(),
    )
    const offen = () => offenePrognosen(z.abend!)
    expect(z.abend!.ansicht).toEqual({ art: 'prognosen' })
    expect(offen().map((r) => r.typ)).toEqual(['uhrzeit', 'jaNein', 'jaNein'])
    expect(new Set(offen().map((r) => r.id)).size).toBe(3)

    // Das Handy geht nur einmal herum: Jeder bekommt alle Fragen auf einmal.
    for (const id of ['s0', 's1', 's2']) {
      const dran = naechsterTipper(offen())!
      expect(dran.spielerId).toBe(id)
      expect(dran.runden).toHaveLength(3)
      z = spiele(
        dran.runden.map((r): Aktion => ({ art: 'prognoseGetippt', id: r.id, spielerId: id, tipp: 'nie' })),
        z,
      )
    }
    expect(naechsterTipper(offen())).toBeNull()

    const zweite = offen()[1]!.id
    z = spiele([{ art: 'prognoseAufgeloest', id: zweite, ergebnis: 'nie', jetzt: um(23) }], z)
    expect(offen()).toHaveLength(2)
    expect(punkte(z)).toEqual([['s0', 2], ['s1', 2], ['s2', 2]])
    // Löschen trifft nur offene Prognosen und lässt die anderen stehen.
    z = spiele([{ art: 'prognoseWeg', id: zweite }, { art: 'prognoseWeg', id: 'p1' }], z)
    expect(z.abend!.runden).toHaveLength(2)
    expect(z.abend!.ansicht).toEqual({ art: 'prognosen' })
  })

  it('schlägt drei Fragen vor, die am Abend noch nicht dran waren', () => {
    const vorrat = ['A?', 'B?', 'C?', 'Wann singt jemand?'].map((text) => ({
      text,
      derbheit: 'harmlos' as const,
    }))
    const { fragen } = neuerPrognoseEntwurf(vorrat, starte().abend!, 1)
    expect(fragen.map((f) => f.text).sort()).toEqual(['A?', 'B?', 'C?'])
  })

  it('erkennt Uhrzeit-Fragen am „Wann“', () => {
    expect(typDerFrage('Wann singt jemand?')).toBe('uhrzeit')
    expect(typDerFrage('Singt jemand irgendwann?')).toBe('jaNein')
  })
})
