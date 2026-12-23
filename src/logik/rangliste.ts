import type { Punkte, Spieler } from './typen'

export interface Rang {
  platz: number
  spieler: Spieler
  punkte: number
}

/** Höchste Punktzahl zuerst. Bei Gleichstand teilen sich alle den Platz (1, 1, 3). */
export function rangliste(spieler: readonly Spieler[], punkte: readonly Punkte[]): Rang[] {
  const summe = new Map<string, number>()
  for (const p of punkte) summe.set(p.spielerId, (summe.get(p.spielerId) ?? 0) + p.punkte)

  const sortiert = spieler
    .map((s) => ({ spieler: s, punkte: summe.get(s.id) ?? 0 }))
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
