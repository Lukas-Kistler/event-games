import { SPIELE } from '../inhalte/texte'
import { bingoStand, gemeinsameLinien, gewinner } from '../logik/bingo'
import { naechsterTipper, treffer } from '../logik/prognose'
import { station, woerterEnde } from '../logik/woerter'
import type {
  AufgabenRunde,
  BingoRunde,
  FotoRunde,
  OddsRunde,
  PrognoseRunde,
  PrognoseTyp,
  Runde,
  Spieler,
  Tipp,
  WoerterRunde,
} from '../logik/typen'
import { aufgabenEnde } from '../logik/aufgaben'
import { fotoEnde, fotoSieger } from '../logik/foto'
import { istTreffer, oddsDran } from '../logik/odds'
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
  if (!einer && ids.length === runde.tipps.length) {
    return typeof runde.ergebnis === 'number' ? 'Alle waren gleich nah dran' : 'Alle lagen richtig'
  }
  return typeof runde.ergebnis === 'number'
    ? `${namen(ids, spieler)} ${einer ? 'war' : 'waren'} am nächsten dran`
    : `${namen(ids, spieler)} ${einer ? 'lag' : 'lagen'} richtig`
}

/** „Kim hat’s geschafft“ */
function geschafft(ids: readonly string[], alle: number, spieler: readonly Spieler[]): string {
  if (ids.length === 0) return 'Niemand hat’s geschafft'
  if (ids.length === alle) return 'Alle haben’s geschafft'
  return `${namen(ids, spieler)} ${ids.length === 1 ? 'hat’s' : 'haben’s'} geschafft`
}

export function woerterErgebnis(runde: WoerterRunde, spieler: readonly Spieler[]): string {
  const ids = runde.aufgaben.filter((a) => a.ergebnis === 'geschafft').map((a) => a.spielerId)
  return geschafft(ids, runde.aufgaben.length, spieler)
}

export function punkteText(punkte: number): string {
  return punkte === 1 ? '1 Punkt' : `${punkte} Punkte`
}

/** „Kim hat’s gemacht“ */
export function oddsErgebnis(runde: OddsRunde, spieler: readonly Spieler[]): string {
  const name = nameVon(runde.fuer, spieler)
  if (!istTreffer(runde)) return `${name} kam davon`
  if (runde.ergebnis === null) return `${name} muss ran`
  return runde.ergebnis === 'gemacht' ? `${name} hat’s gemacht` : `${name} hat gekniffen`
}

export function aufgabenErgebnis(runde: AufgabenRunde, spieler: readonly Spieler[]): string {
  const ids = runde.zettel.filter((z) => z.ergebnis === 'geschafft').map((z) => z.spielerId)
  return geschafft(ids, runde.zettel.length, spieler)
}

export function fotoErgebnis(runde: FotoRunde, spieler: readonly Spieler[]): string {
  return runde.funde.length === 0 ? 'Nichts gefunden' : gewinnt(fotoSieger(runde), spieler)
}

/** „Noch 12 Min.“, solange die Runde läuft */
export function restText(ende: number | null, jetzt: number): string {
  if (ende === null) return 'Ohne Zeitlimit'
  if (jetzt >= ende) return 'Die Zeit ist um'
  return `Noch ${dauerText(Math.ceil((ende - jetzt) / MINUTE) * MINUTE)}`
}

export function rundenTitel(runde: Runde): string {
  return runde.art === 'prognose' ? runde.frage : SPIELE[runde.art].titel
}

/** Eine Zeile zu allen offenen Prognosen zusammen */
export function prognosenText(
  offen: readonly PrognoseRunde[],
  spieler: readonly Spieler[],
  jetzt: number,
): string {
  const dran = naechsterTipper(offen)
  if (dran) return `${nameVon(dran.spielerId, spieler)} muss noch tippen`
  const abgelaufen = offen.filter((r) => r.ende !== null && jetzt > r.ende).length
  if (abgelaufen > 0) return 'Zeit ist um, jetzt auflösen'
  const [erste, ...weitere] = offen
  if (!erste) return ''
  return weitere.length === 0 ? erste.frage : `${erste.frage} Und ${weitere.length} weitere.`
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
    case 'prognose':
      return prognoseErgebnis(runde, spieler)
    case 'woerter': {
      if (runde.beendet !== null) return woerterErgebnis(runde, spieler)
      const hier = station(runde)
      if (hier) return `${nameVon(hier.spielerId, spieler)} muss noch schauen`
      return runde.gestartet === null ? 'Kann losgehen' : restText(woerterEnde(runde), jetzt)
    }
    case 'odds': {
      const dran = oddsDran(runde)
      return dran ? `${nameVon(dran, spieler)} wählt eine Zahl` : oddsErgebnis(runde, spieler)
    }
    case 'aufgaben':
      if (runde.beendet !== null) return aufgabenErgebnis(runde, spieler)
      return restText(aufgabenEnde(runde), jetzt)
    case 'foto': {
      if (runde.beendet !== null) return fotoErgebnis(runde, spieler)
      return `${runde.funde.length} von ${runde.felder.length} gefunden. ${restText(fotoEnde(runde), jetzt)}`
    }
  }
}
