import type { Abend, Spieler } from './typen'

export interface Rang {
  platz: number
  spieler: Spieler
  punkte: number
}

/** Höchste Punktzahl zuerst. Bei Gleichstand teilen sich alle den Platz (1, 1, 3). */
export function rangliste(abend: Pick<Abend, 'spieler' | 'wertungen'>): Rang[] {
  const summe = new Map<string, number>()
  for (const w of abend.wertungen) {
    summe.set(w.spielerId, (summe.get(w.spielerId) ?? 0) + w.punkte)
  }
  const sortiert = abend.spieler
    .map((spieler) => ({ spieler, punkte: summe.get(spieler.id) ?? 0 }))
    .sort((a, b) => b.punkte - a.punkte)

  return sortiert.map((eintrag) => ({
    ...eintrag,
    platz: sortiert.findIndex((e) => e.punkte === eintrag.punkte) + 1,
  }))
}

/** Alle auf Platz 1. Leer, solange niemand Punkte hat. */
export function sieger(raenge: readonly Rang[]): Spieler[] {
  return raenge.filter((r) => r.platz === 1 && r.punkte > 0).map((r) => r.spieler)
}
