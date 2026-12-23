export type EventTyp =
  | 'geburtstag'
  | 'hochzeit'
  | 'barhopping'
  | 'freunde'
  | 'firma'
  | 'silvester'
export type Altersspanne = '18-25' | '26-45' | '46+'
export type FirmaArt = 'feier' | 'arbeitstag'
export type Derbheit = 'harmlos' | 'frech' | 'derb'

export type EventWahl =
  | { typ: 'geburtstag'; alter: Altersspanne }
  | { typ: 'firma'; art: FirmaArt }
  | { typ: 'hochzeit' }
  | { typ: 'barhopping' }
  | { typ: 'freunde' }
  | { typ: 'silvester' }

export interface Spieler {
  id: string
  name: string
  /** Wer früher geht, wird pausiert und behält seine Punkte. */
  pausiert: boolean
}

/** Was alle Spielrunden gemeinsam haben. */
interface RundeBasis {
  id: string
  einsatz: string
  begonnen: number
  beendet: number | null
}

export type BingoModus = 'einzeln' | 'gemeinsam'

export interface BingoKarte {
  /** `null` ist die gemeinsame Karte. */
  spielerId: string | null
  /** 16 Einträge, Zeile für Zeile */
  felder: string[]
}

export interface BingoRunde extends RundeBasis {
  art: 'bingo'
  modus: BingoModus
  eintraege: string[]
  karten: BingoKarte[]
  /** In der Reihenfolge, in der es passiert ist. Daraus ergibt sich, wer zuerst fertig war. */
  markiert: { eintrag: string; zeit: number }[]
  /** Nach dem ersten Bingo wird noch weitergespielt. */
  weiter: boolean
  /** Nur im gemeinsamen Modus */
  ziel: { linien: number; ende: number; teilnehmer: string[] } | null
}

export interface BingoEntwurf {
  art: 'bingo'
  modus: BingoModus
  eintraege: string[]
  linien: number
  /** Uhrzeit wie „23:00“ */
  ende: string
  einsatz: string
}

export type PrognoseTyp = 'jaNein' | 'uhrzeit'

/**
 * „nie“ heißt „passiert nicht“, bei Ja/Nein also „Nein“. Eine Uhrzeit steht als
 * vollständiger Zeitpunkt da, damit das Rechnen über Mitternacht stimmt.
 */
export type Tipp = 'ja' | 'nie' | number

export interface PrognoseRunde extends RundeBasis {
  art: 'prognose'
  typ: PrognoseTyp
  frage: string
  /** Bis wann es passieren muss, um zu zählen */
  ende: number | null
  teilnehmer: string[]
  tipps: { spielerId: string; tipp: Tipp }[]
  /** Was wirklich passiert ist. `null`, solange nicht aufgelöst wurde. */
  ergebnis: Tipp | null
}

export interface Frage {
  text: string
  typ: PrognoseTyp
}

export interface PrognoseEntwurf {
  art: 'prognose'
  /** Alle werden in einem Durchgang getippt und danach einzeln aufgelöst. */
  fragen: Frage[]
  /** Uhrzeit wie „23:00“ oder leer für kein Ende */
  ende: string
  einsatz: string
}

export type Stufe = 'leicht' | 'mittel' | 'schwer'

export interface Wort {
  text: string
  stufe: Stufe
  /** Wer es eingetragen hat, `null` bei Vorschlägen */
  von: string | null
}

export interface WortAufgabe {
  spielerId: string
  wort: Wort
  getauscht: boolean
  /** Wer das Wort auch kennt und bestätigt. `null`, wenn man sich vertraut. */
  zeugeId: string | null
  /** Am Ende der Runde heißt `null` „nicht geschafft“. */
  ergebnis: 'geschafft' | 'aufgeflogen' | null
}

export type WortPruefung = 'vertrauen' | 'mitspieler'

export interface WoerterRunde extends RundeBasis {
  art: 'woerter'
  pruefung: WortPruefung
  /** Minuten, 0 heißt ohne Zeitlimit */
  limit: number
  aufgaben: WortAufgabe[]
  /** Übrige Wörter zum Tauschen */
  vorrat: Wort[]
  /** Wie oft das Handy beim Ansehen der Wörter schon weitergegeben wurde */
  station: number
  /** Ab hier läuft die Zeit. */
  gestartet: number | null
}

export interface WoerterEntwurf {
  art: 'woerter'
  pruefung: WortPruefung
  limit: number
  woerter: Wort[]
  einsatz: string
}

export interface OddsRunde extends RundeBasis {
  art: 'odds'
  /** Setzt den Satz „Wie hoch sind die Chancen, dass du …“ fort. */
  mutprobe: string
  /** Wer herausfordert */
  von: string
  /** Wer es vielleicht machen muss */
  fuer: string
  /** Die Chance steht 1 zu `bis`. */
  bis: number | null
  zahlFuer: number | null
  zahlVon: number | null
  ergebnis: 'gemacht' | 'gekniffen' | null
}

export interface OddsEntwurf {
  art: 'odds'
  mutprobe: string
  von: string
  fuer: string
}

export interface Aufgabe {
  text: string
  punkte: number
}

export interface AufgabenRunde extends RundeBasis {
  art: 'aufgaben'
  /** Minuten, 0 heißt ohne Zeitlimit */
  limit: number
  zettel: {
    spielerId: string
    aufgabe: Aufgabe
    getauscht: boolean
    ergebnis: 'geschafft' | 'gekniffen' | null
  }[]
  /** Übrige Aufgaben zum Tauschen */
  vorrat: Aufgabe[]
}

export interface AufgabenEntwurf {
  art: 'aufgaben'
  limit: number
  eigene: Aufgabe[]
  topf: Aufgabe[]
  einsatz: string
}

export interface FotoFund {
  feld: string
  spielerId: string
  /** Das Bild selbst liegt nur auf dem Handy. `null`, wenn es sich nicht speichern ließ. */
  fotoId: string | null
}

export interface FotoRunde extends RundeBasis {
  art: 'foto'
  limit: number
  /** 9 Dinge, Zeile für Zeile */
  felder: string[]
  /** In der Reihenfolge, in der sie gefunden wurden */
  funde: FotoFund[]
}

export interface FotoEntwurf {
  art: 'foto'
  eintraege: string[]
  limit: number
  einsatz: string
}

export type Runde =
  | BingoRunde
  | PrognoseRunde
  | WoerterRunde
  | OddsRunde
  | AufgabenRunde
  | FotoRunde
export type SpielEntwurf =
  | BingoEntwurf
  | PrognoseEntwurf
  | WoerterEntwurf
  | OddsEntwurf
  | AufgabenEntwurf
  | FotoEntwurf
export type SpielArt = Runde['art']

/** Welcher Bildschirm des Abends offen ist. Wird mitgespeichert. */
export type Ansicht =
  | { art: 'start' }
  | { art: 'entwurf' }
  | { art: 'runde'; id: string }
  /** Alle offenen Prognosen auf einmal */
  | { art: 'prognosen' }

export interface Abend {
  event: EventWahl
  derbheit: Derbheit
  spieler: Spieler[]
  /** Laufende und beendete Runden. Die Punkte werden daraus berechnet, nie gespeichert. */
  runden: Runde[]
  /** Ein Spiel, das gerade vorbereitet wird */
  entwurf: SpielEntwurf | null
  ansicht: Ansicht
  begonnen: number
  beendet: number | null
}

export type Schritt = 'event' | 'zusatz' | 'derbheit' | 'spieler'

/** Punkte, die eine Runde einem Spieler bringt. */
export interface Punkte {
  spielerId: string
  punkte: number
}

/** Was beim Einrichten schon ausgewählt wurde, bevor der Abend startet. */
export interface Entwurf {
  schritt: Schritt
  typ: EventTyp | null
  event: EventWahl | null
  derbheit: Derbheit | null
  namen: string[]
}

export interface AppZustand {
  entwurf: Entwurf
  abend: Abend | null
}
