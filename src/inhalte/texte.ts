import type {
  Altersspanne,
  Derbheit,
  EventTyp,
  EventWahl,
  FirmaArt,
  SpielArt,
  Stufe,
} from '../logik/typen'

export const EVENTS: Record<EventTyp, string> = {
  geburtstag: 'Geburtstag',
  hochzeit: 'Hochzeit',
  barhopping: 'Bar Hopping',
  freunde: 'Freundetreffen',
  firma: 'Firma / Büro',
  silvester: 'Silvester',
}

export const ALTERSSPANNEN: { wert: Altersspanne; titel: string }[] = [
  { wert: '18-25', titel: '18 bis 25' },
  { wert: '26-45', titel: '26 bis 45' },
  { wert: '46+', titel: '46 und älter' },
]

export const FIRMA_ARTEN: { wert: FirmaArt; titel: string; text: string }[] = [
  { wert: 'feier', titel: 'Feier', text: 'Buffet, Ansprache, Kollegen auf der Tanzfläche' },
  { wert: 'arbeitstag', titel: 'Normaler Arbeitstag', text: 'Meetings, Kaffee, Warten auf Feierabend' },
]

export const DERBHEITEN: { wert: Derbheit; titel: string; text: string }[] = [
  { wert: 'harmlos', titel: 'Harmlos', text: 'Da kann auch die Chefin mitlesen.' },
  { wert: 'frech', titel: 'Frech', text: 'Unter Freunden völlig okay.' },
  { wert: 'derb', titel: 'Derb', text: 'Nur, wenn ihr euch gut kennt.' },
]

export const SPIELE: Record<SpielArt, { titel: string; text: string }> = {
  bingo: { titel: 'Moment-Bingo', text: 'Abhaken, was auf dem Event passiert' },
  prognose: { titel: 'Live-Prognosen', text: 'Tippen, was heute noch passiert' },
  woerter: { titel: 'Wörter einbauen', text: 'Geheimes Wort ins Gespräch schmuggeln' },
  odds: { titel: 'Odds Game', text: 'Wie hoch sind die Chancen, dass du …' },
  aufgaben: { titel: 'Real-Life-Aufgaben', text: 'Kleine Aufgaben mit echten Leuten' },
  foto: { titel: 'Foto-Bingo', text: 'Dinge finden und fotografieren' },
}

export const STUFEN: Record<Stufe, string> = {
  leicht: 'Leicht',
  mittel: 'Mittel',
  schwer: 'Schwer',
}

/** Kurzer Zusatz zum Event, z. B. „26 bis 45“. */
export function eventZusatz(event: EventWahl): string | null {
  if (event.typ === 'geburtstag') {
    return ALTERSSPANNEN.find((a) => a.wert === event.alter)!.titel
  }
  if (event.typ === 'firma') return FIRMA_ARTEN.find((f) => f.wert === event.art)!.titel
  return null
}
