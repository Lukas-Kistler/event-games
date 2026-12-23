import { aufgabenPunkte } from './aufgaben'
import { bingoPunkte } from './bingo'
import { fotoPunkte } from './foto'
import { oddsPunkte } from './odds'
import { prognosePunkte } from './prognose'
import { woerterPunkte } from './woerter'
import type { Abend, Punkte, Runde } from './typen'

export function punkteDerRunde(runde: Runde): Punkte[] {
  switch (runde.art) {
    case 'bingo':
      return bingoPunkte(runde)
    case 'prognose':
      return prognosePunkte(runde)
    case 'woerter':
      return woerterPunkte(runde)
    case 'odds':
      return oddsPunkte(runde)
    case 'aufgaben':
      return aufgabenPunkte(runde)
    case 'foto':
      return fotoPunkte(runde)
  }
}

export function punkteDesAbends(abend: Pick<Abend, 'runden'>): Punkte[] {
  return abend.runden.flatMap(punkteDerRunde)
}

export function laufende(abend: Pick<Abend, 'runden'>): Runde[] {
  return abend.runden.filter((r) => r.beendet === null)
}

export function beendete(abend: Pick<Abend, 'runden'>): Runde[] {
  return abend.runden.filter((r) => r.beendet !== null)
}

/** Für den Rückblick: alles Beendete und was beim Schluss des Abends schon Punkte gebracht hatte. */
export function gewertete(abend: Pick<Abend, 'runden' | 'beendet'>): Runde[] {
  return abend.runden
    .filter((r) => r.beendet !== null || punkteDerRunde(r).length > 0)
    .map((r) => ({ ...r, beendet: r.beendet ?? abend.beendet }))
}

/** Die Runde, die gerade offen ist, falls es sie noch gibt. */
export function offeneRunde(abend: Abend): Runde | null {
  const { ansicht } = abend
  return (ansicht.art === 'runde' && abend.runden.find((r) => r.id === ansicht.id)) || null
}
