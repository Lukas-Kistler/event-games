import type { Abend, BingoEntwurf, BingoKarte, BingoRunde, Punkte } from './typen'
import { aktive } from './spieler'
import { alsUhrzeit, istUhrzeit, MINUTE, naechsterZeitpunkt } from './zeit'
import { ausSaat, mische, ziehe } from './zufall'
import type { Vorschlag, Zufall } from './zufall'

export const SEITE = 4
export const FELDER = SEITE * SEITE
export const VORGESCHLAGEN = 24
/** Darunter ähneln sich die Karten stark. */
export const EMPFOHLEN = 20
export const MAX_EINTRAEGE = 40
export const MAX_EINTRAGSLAENGE = 48
export const MAX_ZIEL = 5

const PUNKTE_BINGO = 5
const PUNKTE_GEMEINSAM = 3

const reihe = Array.from({ length: SEITE }, (_, i) => i)
/** Alle Reihen, Spalten und die beiden Diagonalen als Feldnummern */
export const LINIEN: readonly (readonly number[])[] = [
  ...reihe.map((z) => reihe.map((s) => z * SEITE + s)),
  ...reihe.map((s) => reihe.map((z) => z * SEITE + s)),
  reihe.map((i) => i * SEITE + i),
  reihe.map((i) => i * SEITE + (SEITE - 1 - i)),
]

export function volleLinien(
  felder: readonly string[],
  markiert: ReadonlySet<string>,
): (readonly number[])[] {
  return LINIEN.filter((linie) => linie.every((f) => markiert.has(felder[f]!)))
}

export function verteile(
  eintraege: readonly string[],
  fuer: readonly (string | null)[],
  zufall: Zufall,
): BingoKarte[] {
  return fuer.map((spielerId) => ({
    spielerId,
    felder: mische(eintraege, zufall).slice(0, FELDER),
  }))
}

/**
 * Wer zuerst eine volle Linie hatte. Weil ein Moment auf allen Karten zugleich
 * markiert wird, können mehrere im selben Augenblick gewinnen.
 */
export function gewinner(runde: BingoRunde): string[] {
  if (runde.modus !== 'einzeln') return []
  const bisher = new Set<string>()
  for (const { eintrag } of runde.markiert) {
    bisher.add(eintrag)
    const fertig = runde.karten.filter((k) => volleLinien(k.felder, bisher).length > 0)
    if (fertig.length > 0) return fertig.map((k) => k.spielerId!)
  }
  return []
}

/** Volle Linien der gemeinsamen Karte. Was nach dem Ende passiert ist, zählt nicht. */
export function gemeinsameLinien(runde: BingoRunde): number {
  if (!runde.ziel) return 0
  const { ende } = runde.ziel
  const rechtzeitig = runde.markiert.filter((m) => m.zeit <= ende).map((m) => m.eintrag)
  return volleLinien(runde.karten[0]!.felder, new Set(rechtzeitig)).length
}

export type BingoStand = 'offen' | 'geschafft' | 'verpasst'

export function bingoStand(runde: BingoRunde, jetzt: number): BingoStand {
  if (!runde.ziel) return gewinner(runde).length > 0 ? 'geschafft' : 'offen'
  if (gemeinsameLinien(runde) >= runde.ziel.linien) return 'geschafft'
  return jetzt > runde.ziel.ende ? 'verpasst' : 'offen'
}

export function bingoPunkte(runde: BingoRunde): Punkte[] {
  if (!runde.ziel) {
    return gewinner(runde).map((spielerId) => ({ spielerId, punkte: PUNKTE_BINGO }))
  }
  if (gemeinsameLinien(runde) < runde.ziel.linien) return []
  return runde.ziel.teilnehmer.map((spielerId) => ({ spielerId, punkte: PUNKTE_GEMEINSAM }))
}

export type EintragsFehler = 'leer' | 'doppelt'

export function saeubereEintrag(roh: string): string {
  const text = roh.normalize('NFC').replace(/\s+/g, ' ').trim()
  return Array.from(text).slice(0, MAX_EINTRAGSLAENGE).join('').trim()
}

export function pruefeEintrag(roh: string, andere: readonly string[]): EintragsFehler | null {
  const text = saeubereEintrag(roh).toLocaleLowerCase('de')
  if (text === '') return 'leer'
  return andere.some((a) => a.toLocaleLowerCase('de') === text) ? 'doppelt' : null
}

export function kannBingoStarten(entwurf: BingoEntwurf): boolean {
  return (
    entwurf.eintraege.length >= FELDER &&
    (entwurf.modus === 'einzeln' || istUhrzeit(entwurf.ende))
  )
}

export function neuerBingoEntwurf(
  vorrat: readonly Vorschlag[],
  saat: number,
  jetzt: number,
): BingoEntwurf {
  const halbeStunde = 30 * MINUTE
  return {
    art: 'bingo',
    modus: 'einzeln',
    eintraege: ziehe(vorrat, VORGESCHLAGEN, ausSaat(saat)).map((v) => v.text),
    linien: 2,
    ende: alsUhrzeit(Math.ceil(jetzt / halbeStunde) * halbeStunde + 4 * halbeStunde),
    einsatz: '',
  }
}

export type BingoAktion =
  | { art: 'bingoEintragDazu'; text: string }
  | { art: 'bingoEintragGeaendert'; alt: string; neu: string }
  | { art: 'bingoEintragWeg'; text: string }
  /** Ersetzt einen Eintrag durch einen neuen Vorschlag, ohne `text` alle. */
  | { art: 'bingoGewuerfelt'; text: string | null; vorrat: readonly Vorschlag[]; saat: number }
  | { art: 'bingoGetippt'; id: string; eintrag: string; jetzt: number }
  | { art: 'bingoWeiter'; id: string }

function aendereEintraege(entwurf: BingoEntwurf, aktion: BingoAktion): string[] {
  const { eintraege } = entwurf
  switch (aktion.art) {
    case 'bingoEintragDazu':
      if (eintraege.length >= MAX_EINTRAEGE || pruefeEintrag(aktion.text, eintraege)) {
        return eintraege
      }
      // Oben, damit man den eigenen Eintrag in der langen Liste gleich sieht.
      return [saeubereEintrag(aktion.text), ...eintraege]
    case 'bingoEintragGeaendert': {
      const andere = eintraege.filter((e) => e !== aktion.alt)
      if (pruefeEintrag(aktion.neu, andere)) return eintraege
      return eintraege.map((e) => (e === aktion.alt ? saeubereEintrag(aktion.neu) : e))
    }
    case 'bingoEintragWeg':
      return eintraege.filter((e) => e !== aktion.text)
    case 'bingoGewuerfelt': {
      const zufall = ausSaat(aktion.saat)
      if (aktion.text === null) return ziehe(aktion.vorrat, VORGESCHLAGEN, zufall).map((v) => v.text)
      const frei = aktion.vorrat.filter((v) => pruefeEintrag(v.text, eintraege) === null)
      const [neu] = ziehe(frei, 1, zufall)
      return neu ? eintraege.map((e) => (e === aktion.text ? neu.text : e)) : eintraege
    }
    default:
      return eintraege
  }
}

export function starteBingo(
  entwurf: BingoEntwurf,
  abend: Abend,
  start: { id: string; saat: number; jetzt: number },
): BingoRunde | null {
  if (!kannBingoStarten(entwurf)) return null
  const teilnehmer = aktive(abend.spieler).map((s) => s.id)
  const gemeinsam = entwurf.modus === 'gemeinsam'
  return {
    art: 'bingo',
    id: start.id,
    einsatz: entwurf.einsatz.trim(),
    begonnen: start.jetzt,
    beendet: null,
    modus: entwurf.modus,
    eintraege: entwurf.eintraege,
    karten: verteile(entwurf.eintraege, gemeinsam ? [null] : teilnehmer, ausSaat(start.saat)),
    markiert: [],
    weiter: false,
    ziel: gemeinsam
      ? {
          linien: entwurf.linien,
          ende: naechsterZeitpunkt(entwurf.ende, start.jetzt),
          teilnehmer,
        }
      : null,
  }
}

function aendereRunde(runde: BingoRunde, aktion: BingoAktion): BingoRunde {
  if (runde.beendet !== null) return runde
  if (aktion.art === 'bingoWeiter') return { ...runde, weiter: true }
  if (aktion.art !== 'bingoGetippt' || !runde.eintraege.includes(aktion.eintrag)) return runde

  const ohne = runde.markiert.filter((m) => m.eintrag !== aktion.eintrag)
  const markiert =
    ohne.length < runde.markiert.length
      ? ohne
      : [...ohne, { eintrag: aktion.eintrag, zeit: aktion.jetzt }]
  const neu = { ...runde, markiert }
  // Wird das Bingo zurückgenommen, soll das nächste wieder gefeiert werden.
  return bingoStand(neu, aktion.jetzt) === 'offen' ? { ...neu, weiter: false } : neu
}

export function reduziereBingo(abend: Abend, aktion: BingoAktion): Abend {
  if ('id' in aktion) {
    const runden = abend.runden.map((r) =>
      r.art === 'bingo' && r.id === aktion.id ? aendereRunde(r, aktion) : r,
    )
    return { ...abend, runden }
  }
  if (abend.entwurf?.art !== 'bingo') return abend
  const eintraege = aendereEintraege(abend.entwurf, aktion)
  return { ...abend, entwurf: { ...abend.entwurf, eintraege } }
}
