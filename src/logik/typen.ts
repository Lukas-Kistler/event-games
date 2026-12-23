export type EventTyp = 'geburtstag' | 'barhopping' | 'firma' | 'silvester'
export type Altersspanne = '18-25' | '26-45' | '46+'
export type FirmaArt = 'feier' | 'arbeitstag'
export type Derbheit = 'harmlos' | 'frech' | 'derb'

export type EventWahl =
  | { typ: 'geburtstag'; alter: Altersspanne }
  | { typ: 'firma'; art: FirmaArt }
  | { typ: 'barhopping' }
  | { typ: 'silvester' }

export interface Spieler {
  id: string
  name: string
  /** Wer früher geht, wird pausiert und behält seine Punkte. */
  pausiert: boolean
}

/** Punkte werden einzeln verbucht, damit sich eine Wertung später zurücknehmen lässt. */
export interface Wertung {
  id: string
  spielerId: string
  punkte: number
  grund: string
  /** Zeitpunkt in Millisekunden */
  zeit: number
}

export interface Abend {
  event: EventWahl
  derbheit: Derbheit
  spieler: Spieler[]
  wertungen: Wertung[]
  begonnen: number
  beendet: number | null
}

export type Schritt = 'event' | 'zusatz' | 'derbheit' | 'spieler'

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
