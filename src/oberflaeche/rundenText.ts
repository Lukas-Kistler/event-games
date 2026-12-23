import { bingoStand, gemeinsameLinien, gewinner } from '../logik/bingo'
import type { BingoRunde, Runde, Spieler } from '../logik/typen'
import { alsUhrzeit } from '../logik/zeit'

const liste = new Intl.ListFormat('de', { type: 'conjunction' })

export function namen(ids: readonly string[], spieler: readonly Spieler[]): string {
  return liste.format(spieler.filter((s) => ids.includes(s.id)).map((s) => s.name))
}

/** „Kim gewinnt“ oder „Alex und Kim gewinnen“ */
export function gewinnt(ids: readonly string[], spieler: readonly Spieler[]): string {
  return `${namen(ids, spieler)} ${ids.length === 1 ? 'gewinnt' : 'gewinnen'}`
}

export function linienText(runde: BingoRunde): string {
  const ziel = runde.ziel?.linien ?? 0
  return `${gemeinsameLinien(runde)} von ${ziel} ${ziel === 1 ? 'Linie' : 'Linien'}`
}

/** Eine Zeile zum Stand der Runde, für die Startseite des Abends */
export function standText(runde: Runde, spieler: readonly Spieler[], jetzt: number): string {
  switch (runde.art) {
    case 'bingo': {
      const stand = bingoStand(runde, runde.beendet ?? jetzt)
      if (!runde.ziel) {
        if (stand === 'geschafft') return gewinnt(gewinner(runde), spieler)
        const n = runde.markiert.length
        if (runde.beendet !== null) return 'Kein Bingo'
        return n === 1 ? '1 Moment abgehakt' : `${n} Momente abgehakt`
      }
      if (stand === 'geschafft') return 'Gemeinsam geschafft'
      if (stand === 'verpasst' || runde.beendet !== null) return 'Nicht geschafft'
      return `${linienText(runde)}, Zeit bis ${alsUhrzeit(runde.ziel.ende)}`
    }
  }
}
