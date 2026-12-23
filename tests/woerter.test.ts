import { describe, expect, it } from 'vitest'
import { WOERTER } from '../src/inhalte/woerter'
import { gewertete, punkteDesAbends } from '../src/logik/runden'
import type { AppZustand, WoerterEntwurf, WoerterRunde, Wort } from '../src/logik/typen'
import {
  neuerWoerterEntwurf,
  station,
  stationen,
  teileZu,
  woerterEnde,
} from '../src/logik/woerter'
import { MINUTE } from '../src/logik/zeit'
import type { Aktion } from '../src/logik/zustand'
import { JETZT, laufenderAbend, spiele } from './hilfe'

const w = (text: string, von: string | null = null, stufe: Wort['stufe'] = 'mittel'): Wort => ({
  text,
  stufe,
  von,
})
const topf = ['a', 'b', 'c', 'd', 'e', 'f'].map((t) => w(t))

function starte(neu: Partial<WoerterEntwurf> = {}, saat = 1, von = laufenderAbend()): AppZustand {
  const entwurf: WoerterEntwurf = {
    art: 'woerter',
    pruefung: 'vertrauen',
    limit: 30,
    woerter: topf,
    einsatz: '',
    ...neu,
  }
  return spiele(
    [
      { art: 'spielVorbereiten', entwurf },
      { art: 'rundeStarten', id: 'w1', saat, jetzt: JETZT },
    ],
    von,
  )
}
const runde = (z: AppZustand) => z.abend!.runden.at(-1) as WoerterRunde
const weiter: Aktion = { art: 'wortWeitergegeben', id: 'w1' }
const tauschen: Aktion = { art: 'wortGetauscht', id: 'w1' }
const los: Aktion = { art: 'woerterLos', id: 'w1', jetzt: JETZT }

describe('Wörter zuteilen', () => {
  it('gibt niemandem das eigene Wort, auch wenn es nur auf eine Art aufgeht', () => {
    // b und c haben alles eingetragen, nur a darf beide Wörter von b und c nehmen.
    const woerter = [w('1', 'b'), w('2', 'c'), w('3', 'b')]
    const { zugeteilt } = teileZu(woerter, ['a', 'b', 'c'])
    expect(zugeteilt[1]!.text).toBe('2')
    expect(new Set(zugeteilt.map((x) => x.text)).size).toBe(3)
  })

  it('gibt notfalls doch ein eigenes, aber jedem genau eins', () => {
    const { zugeteilt, rest } = teileZu([w('1', 'a'), w('2', 'a'), w('3', 'a')], ['a', 'b'])
    expect(zugeteilt[1]!.von).toBe('a')
    expect(new Set([...zugeteilt, ...rest].map((x) => x.text)).size).toBe(3)
  })

  it('bringt eigene Wörter vor den Vorschlägen und nie beim Urheber', () => {
    for (let saat = 0; saat < 60; saat++) {
      const { aufgaben } = runde(starte({ woerter: [...topf, w('x', 's0'), w('y', 's1')] }, saat))
      const texte = aufgaben.map((a) => a.wort.text)
      expect(texte).toEqual(expect.arrayContaining(['x', 'y']))
      expect(aufgaben.every((a) => a.wort.von !== a.spielerId)).toBe(true)
    }
  })

  it('startet nicht, wenn Wörter fehlen', () => {
    expect(starte({ woerter: topf.slice(0, 2) }).abend!.runden).toEqual([])
  })
})

describe('Topf', () => {
  const start = spiele(
    [{ art: 'spielVorbereiten', entwurf: neuerWoerterEntwurf(WOERTER, { runden: [] }, 1) }],
    laufenderAbend(),
  )
  const entwurf = (z: AppZustand) => z.abend!.entwurf as WoerterEntwurf

  it('mischt alle drei Stufen und wiederholt am selben Abend nichts', () => {
    const stufen = entwurf(start).woerter.map((x) => x.stufe)
    expect(new Set(stufen)).toEqual(new Set(['leicht', 'mittel', 'schwer']))
    const nur = (t: string[]) => ({ leicht: t, mittel: [], schwer: [] })
    const neu = neuerWoerterEntwurf(nur(['a', 'b', 'c', 'd', 'e', 'f', 'g']), starte().abend!, 1)
    expect(neu.woerter).toHaveLength(4)
  })

  it('ergänzt, ändert und löscht ohne Doppelte', () => {
    const erstes = entwurf(start).woerter[0]!
    const z = spiele(
      [
        { art: 'wortDazu', wort: w('  Mein  Wort ', 's0', 'schwer') },
        { art: 'wortDazu', wort: w('mein wort', 's1') },
        { art: 'wortGeaendert', alt: erstes.text, neu: { ...erstes, text: 'Mein Wort' } },
        { art: 'wortWeg', text: erstes.text },
      ],
      start,
    )
    expect(entwurf(z).woerter[0]).toEqual(w('Mein Wort', 's0', 'schwer'))
    expect(entwurf(z).woerter).toHaveLength(entwurf(start).woerter.length)
  })
})

describe('Handy herumgeben', () => {
  it('zeigt bei Vertrauen jedem nur das eigene Wort', () => {
    let z = starte()
    for (const id of ['s0', 's1', 's2']) {
      expect(station(runde(z))).toMatchObject({ spielerId: id, alsZeuge: null })
      expect(station(runde(z))!.eigenes!.spielerId).toBe(id)
      z = spiele([weiter], z)
    }
    expect(station(runde(z))).toBeNull()
  })

  it.each([2, 3, 6])('zeigt mit Zeugen zu %s jedes Wort genau zwei Leuten', (n) => {
    const namen = ['Alex', 'Kim', 'Toni', 'Robin', 'Alex 2', 'Kim 2'].slice(0, n)
    for (let saat = 0; saat < 20; saat++) {
      let z = starte({ pruefung: 'mitspieler' }, saat, laufenderAbend(namen))
      const gesehen = new Map<string, string[]>()
      for (let i = 0; i < stationen(runde(z)); i++) {
        const hier = station(runde(z))!
        for (const a of [hier.eigenes, hier.alsZeuge]) {
          if (a) gesehen.set(a.spielerId, [...(gesehen.get(a.spielerId) ?? []), hier.spielerId])
        }
        z = spiele([weiter], z)
      }
      expect(station(runde(z))).toBeNull()
      expect(runde(z).aufgaben).toHaveLength(n)
      for (const a of runde(z).aufgaben) {
        expect(a.zeugeId).not.toBe(a.spielerId)
        // Erst man selbst, damit das Tauschen vor dem Zeugen passiert.
        expect(gesehen.get(a.spielerId)).toEqual([a.spielerId, a.zeugeId])
      }
    }
  })

  it('tauscht genau einmal, nur das Wort der Person mit dem Handy', () => {
    const start = starte()
    const vorher = runde(start).aufgaben.map((a) => a.wort.text)
    const einmal = runde(spiele([tauschen], start)).aufgaben.map((a) => a.wort.text)
    expect(einmal[0]).not.toBe(vorher[0])
    expect(einmal.slice(1)).toEqual(vorher.slice(1))
    expect(runde(spiele([tauschen, tauschen], start)).aufgaben[0]!.wort.text).toBe(einmal[0])
  })

  it('gibt beim Tauschen möglichst kein eigenes Wort', () => {
    const woerter = [w('x', 's0'), w('y', 's0'), w('z', 's0'), w('a'), w('b')]
    for (let saat = 0; saat < 40; saat++) {
      const z = spiele([tauschen], starte({ woerter }, saat))
      expect(runde(z).aufgaben[0]!.wort.von).toBeNull()
    }
  })
})

describe('Punkte und Zeit', () => {
  const bereit = spiele(
    [weiter, weiter, weiter],
    starte({ woerter: [w('l', null, 'leicht'), w('m'), w('s', null, 'schwer')] }),
  )
  const erg = (n: number, ergebnis: 'geschafft' | 'aufgeflogen' | null): Aktion => ({
    art: 'wortErgebnis',
    id: 'w1',
    spielerId: `s${n}`,
    ergebnis,
  })
  const punkte = (z: AppZustand) => punkteDesAbends(z.abend!)

  it('gibt 1, 2 oder 3 Punkte je nach Schwierigkeit', () => {
    const z = spiele([los, erg(0, 'geschafft'), erg(1, 'geschafft'), erg(2, 'geschafft')], bereit)
    expect(punkte(z).map((p) => p.punkte).sort()).toEqual([1, 2, 3])
  })

  it('gibt für aufgeflogen oder nicht geschafft nichts und lässt sich zurücknehmen', () => {
    const z = spiele([los, erg(0, 'geschafft'), erg(1, 'aufgeflogen')], bereit)
    expect(punkte(z).map((p) => p.spielerId)).toEqual(['s0'])
    expect(punkte(spiele([erg(0, null)], z))).toEqual([])
  })

  it('zählt am Ende des Abends mit, auch wenn die Runde noch lief', () => {
    const z = spiele([los, erg(0, 'geschafft'), { art: 'abendBeenden', jetzt: JETZT + 1 }], bereit)
    expect(gewertete(z.abend!)).toMatchObject([{ id: 'w1', beendet: JETZT + 1 }])
    const ohne = spiele([los, { art: 'abendBeenden', jetzt: JETZT + 1 }], bereit)
    expect(gewertete(ohne.abend!)).toEqual([])
  })

  it('startet erst, wenn alle ihr Wort kennen', () => {
    expect(runde(spiele([weiter, los], starte())).gestartet).toBeNull()
    expect(runde(spiele([erg(0, 'geschafft')], bereit)).aufgaben[0]!.ergebnis).toBeNull()
  })

  it('zählt die Zeit ab dem Start, ohne Limit gar nicht', () => {
    expect(woerterEnde(runde(bereit))).toBeNull()
    expect(woerterEnde(runde(spiele([los], bereit)))).toBe(JETZT + 30 * MINUTE)
    const ohne = spiele([weiter, weiter, weiter, los], starte({ limit: 0 }))
    expect(woerterEnde(runde(ohne))).toBeNull()
  })
})
