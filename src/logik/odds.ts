import { saeubereEintrag } from './eintrag'
import { aktive } from './spieler'
import type { Abend, OddsEntwurf, OddsRunde, Punkte, Spieler } from './typen'
import { ausSaat, mische } from './zufall'
import type { Vorschlag } from './zufall'

export const MAX_MUTPROBE = 90
/** „1 zu …“: Je kleiner, desto eher muss man ran. */
export const CHANCEN = [3, 5, 10, 20, 50]

const PUNKTE_GEMACHT = 3
const PUNKTE_GEKNIFFEN = 1

/** Mutproben, die am selben Abend noch nicht dran waren. Sind alle durch, geht es von vorn los. */
export function freieMutproben(
  vorrat: readonly Vorschlag[],
  abend: Pick<Abend, 'runden'>,
): readonly Vorschlag[] {
  const weg = new Set(abend.runden.flatMap((r) => (r.art === 'odds' ? [r.mutprobe] : [])))
  const frei = vorrat.filter((v) => !weg.has(v.text))
  return frei.length > 0 ? frei : vorrat
}

export function neuerOddsEntwurf(
  vorrat: readonly Vorschlag[],
  abend: Pick<Abend, 'runden' | 'spieler'>,
  saat: number,
): OddsEntwurf {
  const zufall = ausSaat(saat)
  const [von, fuer] = mische(aktive(abend.spieler), zufall)
  const [mutprobe] = mische(freieMutproben(vorrat, abend), zufall)
  return { art: 'odds', mutprobe: mutprobe?.text ?? '', von: von!.id, fuer: fuer!.id }
}

export function kannOddsStarten(entwurf: OddsEntwurf, spieler: readonly Spieler[]): boolean {
  const da = new Set(aktive(spieler).map((s) => s.id))
  return (
    entwurf.mutprobe.trim() !== '' &&
    entwurf.von !== entwurf.fuer &&
    da.has(entwurf.von) &&
    da.has(entwurf.fuer)
  )
}

export function starteOdds(
  entwurf: OddsEntwurf,
  abend: Abend,
  start: { id: string; jetzt: number },
): OddsRunde | null {
  if (!kannOddsStarten(entwurf, abend.spieler)) return null
  return {
    art: 'odds',
    id: start.id,
    // Die Mutprobe selbst ist der Einsatz.
    einsatz: '',
    begonnen: start.jetzt,
    beendet: null,
    mutprobe: saeubereEintrag(entwurf.mutprobe, MAX_MUTPROBE).replace(/\?+$/, ''),
    von: entwurf.von,
    fuer: entwurf.fuer,
    bis: null,
    zahlFuer: null,
    zahlVon: null,
    ergebnis: null,
  }
}

/** Wer als Nächstes verdeckt eine Zahl wählt. `null`, wenn beide gewählt haben. */
export function oddsDran(runde: OddsRunde): string | null {
  if (runde.zahlFuer === null) return runde.fuer
  return runde.zahlVon === null ? runde.von : null
}

export function istTreffer(runde: OddsRunde): boolean {
  return runde.zahlFuer !== null && runde.zahlFuer === runde.zahlVon
}

/** Mut wird belohnt. Wer kneift, schenkt der anderen Person einen Punkt. */
export function oddsPunkte(runde: OddsRunde): Punkte[] {
  if (!istTreffer(runde) || runde.ergebnis === null) return []
  return runde.ergebnis === 'gemacht'
    ? [{ spielerId: runde.fuer, punkte: PUNKTE_GEMACHT }]
    : [{ spielerId: runde.von, punkte: PUNKTE_GEKNIFFEN }]
}

export type OddsAktion =
  /** Die herausgeforderte Person nennt die Chance und wählt gleich ihre Zahl. */
  | { art: 'oddsChance'; id: string; bis: number; zahl: number }
  | { art: 'oddsZahl'; id: string; zahl: number }
  | { art: 'oddsNochmal'; id: string }
  | { art: 'oddsErgebnis'; id: string; ergebnis: OddsRunde['ergebnis']; jetzt: number }

export function reduziereOdds(runde: OddsRunde, aktion: OddsAktion): OddsRunde {
  if (runde.beendet !== null) return runde
  const passt = (zahl: number, bis: number) => Number.isInteger(zahl) && zahl >= 1 && zahl <= bis

  switch (aktion.art) {
    case 'oddsChance':
      if (oddsDran(runde) !== runde.fuer || !passt(aktion.zahl, aktion.bis)) return runde
      return { ...runde, bis: aktion.bis, zahlFuer: aktion.zahl }
    case 'oddsZahl':
      if (oddsDran(runde) !== runde.von || !passt(aktion.zahl, runde.bis ?? 0)) return runde
      return { ...runde, zahlVon: aktion.zahl }
    case 'oddsNochmal':
      return { ...runde, bis: null, zahlFuer: null, zahlVon: null }
    case 'oddsErgebnis':
      // Ohne Treffer gibt es nichts zu machen, mit Treffer muss eine Antwort her.
      if (oddsDran(runde) !== null || istTreffer(runde) !== (aktion.ergebnis !== null)) return runde
      return { ...runde, ergebnis: aktion.ergebnis, beendet: aktion.jetzt }
  }
}
