import { SPIELE } from '../inhalte/texte'
import { bingoStand, gemeinsameLinien, gewinner } from '../logik/bingo'
import { ohneTipp, treffer } from '../logik/prognose'
import type { BingoRunde, PrognoseRunde, PrognoseTyp, Runde, Spieler, Tipp } from '../logik/typen'
import { MINUTE, alsUhrzeit } from '../logik/zeit'

const liste = new Intl.ListFormat('de', { type: 'conjunction' })

export function namen(ids: readonly string[], spieler: readonly Spieler[]): string {
  return liste.format(spieler.filter((s) => ids.includes(s.id)).map((s) => s.name))
}

export function nameVon(id: string | null, spieler: readonly Spieler[]): string {
  return spieler.find((s) => s.id === id)?.name ?? ''
}

/** „5 Min.“ oder „1 Std. 20 Min.“ */
export function dauerText(dauer: number): string {
  const minuten = Math.round(dauer / MINUTE)
  const h = Math.floor(minuten / 60)
  const m = minuten % 60
  return [h > 0 && `${h} Std.`, (m > 0 || h === 0) && `${m} Min.`].filter(Boolean).join(' ')
}

/** „Kim gewinnt“ oder „Alex und Kim gewinnen“ */
export function gewinnt(ids: readonly string[], spieler: readonly Spieler[]): string {
  return `${namen(ids, spieler)} ${ids.length === 1 ? 'gewinnt' : 'gewinnen'}`
}

export function linienText(runde: BingoRunde): string {
  const ziel = runde.ziel?.linien ?? 0
  return `${gemeinsameLinien(runde)} von ${ziel} ${ziel === 1 ? 'Linie' : 'Linien'}`
}

export function tippText(tipp: Tipp, typ: PrognoseTyp): string {
  if (typeof tipp === 'number') return alsUhrzeit(tipp)
  if (tipp === 'ja') return 'Ja'
  return typ === 'jaNein' ? 'Nein' : 'Passiert nicht'
}

export function ergebnisText({ ergebnis }: PrognoseRunde): string {
  if (typeof ergebnis === 'number') return `Passiert um ${alsUhrzeit(ergebnis)}`
  return ergebnis === 'ja' ? 'Ja, ist passiert' : 'Nicht passiert'
}

/** „Kim lag richtig“ oder „Alex und Kim waren am nächsten dran“ */
export function prognoseErgebnis(runde: PrognoseRunde, spieler: readonly Spieler[]): string {
  if (runde.ergebnis === null) return 'Nicht aufgelöst'
  const ids = treffer(runde)
  if (ids.length === 0) return 'Alle lagen daneben'
  const einer = ids.length === 1
  return typeof runde.ergebnis === 'number'
    ? `${namen(ids, spieler)} ${einer ? 'war' : 'waren'} am nächsten dran`
    : `${namen(ids, spieler)} ${einer ? 'lag' : 'lagen'} richtig`
}

export function rundenTitel(runde: Runde): string {
  return runde.art === 'prognose' ? runde.frage : SPIELE[runde.art].titel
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
    case 'prognose': {
      if (runde.beendet !== null) return prognoseErgebnis(runde, spieler)
      const [dran] = ohneTipp(runde)
      if (dran) return `${nameVon(dran, spieler)} muss noch tippen`
      if (runde.ende === null) return 'Alle haben getippt'
      return jetzt > runde.ende ? 'Zeit ist um, jetzt auflösen' : `Zählt bis ${alsUhrzeit(runde.ende)}`
    }
  }
}
