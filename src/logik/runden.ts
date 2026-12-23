import { bingoPunkte } from './bingo'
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

/** Die Runde, die gerade offen ist, falls es sie noch gibt. */
export function offeneRunde(abend: Abend): Runde | null {
  const { ansicht } = abend
  return (ansicht.art === 'runde' && abend.runden.find((r) => r.id === ansicht.id)) || null
}
