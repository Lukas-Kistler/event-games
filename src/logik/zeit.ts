export const MINUTE = 60_000
/** Zeitlimits zur Auswahl, in Minuten */
export const LIMITS = [15, 30, 60]

/** Schneidet Sekunden ab: Verglichen wird, was auf der Uhr steht. */
export function aufMinute(zeit: number): number {
  return Math.floor(zeit / MINUTE) * MINUTE
}

export function istUhrzeit(text: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(text)
}

function amSelbenTag(uhrzeit: string, zeit: number, tage: number): number {
  const [h, m] = uhrzeit.split(':').map(Number)
  const d = new Date(zeit)
  // Über das Datum gerechnet statt mit 24 Stunden, damit die Zeitumstellung stimmt.
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + tage, h, m).getTime()
}

/** Der nächste Moment ab jetzt, zu dem die Uhr diese Zeit zeigt. */
export function naechsterZeitpunkt(uhrzeit: string, jetzt: number): number {
  const heute = amSelbenTag(uhrzeit, jetzt, 0)
  return heute >= aufMinute(jetzt) ? heute : amSelbenTag(uhrzeit, jetzt, 1)
}

/** Der letzte Moment bis jetzt, zu dem die Uhr diese Zeit gezeigt hat. */
export function letzterZeitpunkt(uhrzeit: string, jetzt: number): number {
  const heute = amSelbenTag(uhrzeit, jetzt, 0)
  return heute <= jetzt ? heute : amSelbenTag(uhrzeit, jetzt, -1)
}

export function alsUhrzeit(zeit: number): string {
  const d = new Date(zeit)
  return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':')
}
