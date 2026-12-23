import type { Derbheit, EventTyp, EventWahl } from '../logik/typen'
import type { Vorschlag } from '../logik/zufall'

/** Grundthemen und die Zusätze, die je nach Antwort beim Einrichten dazukommen. */
export type Thema =
  | EventTyp
  | 'geburtstag:18-25'
  | 'geburtstag:26-45'
  | 'geburtstag:46+'
  | 'firma:feier'
  | 'firma:arbeitstag'

export type NachDerbheit<T> = Record<Derbheit, T[]>
export type NachThema<T> = Record<Thema, NachDerbheit<T>>

const STUFEN: Derbheit[] = ['harmlos', 'frech', 'derb']

export function themen(event: EventWahl): Thema[] {
  if (event.typ === 'geburtstag') return ['geburtstag', `geburtstag:${event.alter}`]
  if (event.typ === 'firma') return ['firma', `firma:${event.art}`]
  return [event.typ]
}

/** „Frech“ enthält auch Harmloses, „derb“ enthält alles. */
export function bisDerbheit<T>(
  inhalt: NachDerbheit<T>,
  hoechstens: Derbheit,
): { wert: T; derbheit: Derbheit }[] {
  return STUFEN.slice(0, STUFEN.indexOf(hoechstens) + 1).flatMap((derbheit) =>
    inhalt[derbheit].map((wert) => ({ wert, derbheit })),
  )
}

export function textVorrat(
  inhalt: NachThema<string>,
  event: EventWahl,
  derbheit: Derbheit,
): Vorschlag[] {
  return themen(event).flatMap((t) => vorschlaege(inhalt[t], derbheit))
}

export function vorschlaege(inhalt: NachDerbheit<string>, derbheit: Derbheit): Vorschlag[] {
  return bisDerbheit(inhalt, derbheit).map((e) => ({ text: e.wert, derbheit: e.derbheit }))
}
