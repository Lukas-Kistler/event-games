import { aktive } from './spieler'
import type { Abend, PrognoseEntwurf, PrognoseRunde, PrognoseTyp, Punkte, Tipp } from './typen'
import { aufMinute, istUhrzeit, naechsterZeitpunkt } from './zeit'

export const MAX_FRAGE = 80

const PUNKTE: Record<PrognoseTyp, number> = { jaNein: 2, uhrzeit: 3 }

export function neuerPrognoseEntwurf(): PrognoseEntwurf {
  return { art: 'prognose', typ: 'jaNein', frage: '', ende: '', einsatz: '' }
}

/** Fragen mit „Wann“ wollen eine Uhrzeit, alle anderen Ja oder Nein. */
export function typDerFrage(frage: string): PrognoseTyp {
  return /^\s*wann\b/i.test(frage) ? 'uhrzeit' : 'jaNein'
}

export function kannPrognoseStarten(entwurf: PrognoseEntwurf): boolean {
  return entwurf.frage.trim() !== '' && (entwurf.ende === '' || istUhrzeit(entwurf.ende))
}

export function startePrognose(
  entwurf: PrognoseEntwurf,
  abend: Abend,
  start: { id: string; jetzt: number },
): PrognoseRunde | null {
  if (!kannPrognoseStarten(entwurf)) return null
  return {
    art: 'prognose',
    id: start.id,
    einsatz: entwurf.einsatz.trim(),
    begonnen: start.jetzt,
    beendet: null,
    typ: entwurf.typ,
    frage: entwurf.frage.replace(/\s+/g, ' ').trim().slice(0, MAX_FRAGE),
    ende: entwurf.ende ? naechsterZeitpunkt(entwurf.ende, start.jetzt) : null,
    teilnehmer: aktive(abend.spieler).map((s) => s.id),
    tipps: [],
    ergebnis: null,
  }
}

/** Wer noch tippen muss, in der Reihenfolge, in der das Handy herumgeht. */
export function ohneTipp(runde: PrognoseRunde): string[] {
  const fertig = new Set(runde.tipps.map((t) => t.spielerId))
  return runde.teilnehmer.filter((id) => !fertig.has(id))
}

export function abstand(tipp: number, ergebnis: number): number {
  return Math.abs(aufMinute(tipp) - aufMinute(ergebnis))
}

/** Wer Punkte bekommt. Bei Uhrzeiten alle, die gleich nah dran sind. */
export function treffer(runde: PrognoseRunde): string[] {
  const { ergebnis, tipps } = runde
  if (typeof ergebnis !== 'number') {
    return tipps.filter((t) => t.tipp === ergebnis).map((t) => t.spielerId)
  }
  const abstaende = tipps.flatMap(({ spielerId, tipp }) =>
    typeof tipp === 'number' ? [{ spielerId, weit: abstand(tipp, ergebnis) }] : [],
  )
  const naechster = Math.min(...abstaende.map((a) => a.weit))
  return abstaende.filter((a) => a.weit === naechster).map((a) => a.spielerId)
}

export function prognosePunkte(runde: PrognoseRunde): Punkte[] {
  return treffer(runde).map((spielerId) => ({ spielerId, punkte: PUNKTE[runde.typ] }))
}

export type ZeitFehler = 'zuFrueh' | 'zuSpaet'

/** Ein Tipp oder eine Auflösung muss in die Zeit fallen, in der die Prognose läuft. */
export function pruefeZeit(runde: PrognoseRunde, zeit: number): ZeitFehler | null {
  if (zeit < aufMinute(runde.begonnen)) return 'zuFrueh'
  return runde.ende !== null && aufMinute(zeit) > runde.ende ? 'zuSpaet' : null
}

function passt(runde: PrognoseRunde, tipp: Tipp): boolean {
  if (tipp === 'nie') return true
  if (runde.typ === 'jaNein') return tipp === 'ja'
  return typeof tipp === 'number' && pruefeZeit(runde, tipp) === null
}

export type PrognoseAktion =
  | { art: 'prognoseGetippt'; id: string; spielerId: string; tipp: Tipp }
  /** Jemand tippt bei dieser Prognose nicht mit. */
  | { art: 'prognoseOhne'; id: string; spielerId: string }
  | { art: 'prognoseAufgeloest'; id: string; ergebnis: Tipp; jetzt: number }

export function reduzierePrognose(runde: PrognoseRunde, aktion: PrognoseAktion): PrognoseRunde {
  if (runde.beendet !== null) return runde
  const offen = ohneTipp(runde)

  switch (aktion.art) {
    case 'prognoseGetippt': {
      const { spielerId, tipp } = aktion
      if (!offen.includes(spielerId) || !passt(runde, tipp)) return runde
      return { ...runde, tipps: [...runde.tipps, { spielerId, tipp }] }
    }
    case 'prognoseOhne':
      if (!offen.includes(aktion.spielerId) || runde.teilnehmer.length === 1) return runde
      return { ...runde, teilnehmer: runde.teilnehmer.filter((id) => id !== aktion.spielerId) }
    case 'prognoseAufgeloest':
      if (offen.length > 0 || !passt(runde, aktion.ergebnis)) return runde
      return { ...runde, ergebnis: aktion.ergebnis, beendet: aktion.jetzt }
  }
}
