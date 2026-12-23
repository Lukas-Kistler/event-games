import { startZustand } from './zustand'
import type { AppZustand } from './typen'

export const SCHLUESSEL = 'event-games'
/** Ein Stand, den die App nicht lesen kann, wird hier aufgehoben statt gelöscht. */
export const SCHLUESSEL_UNLESBAR = 'event-games-unlesbar'

/**
 * Bei jeder Änderung am Aufbau von AppZustand um 1 erhöhen und unten in
 * `umbauten` eintragen, wie aus dem alten Stand der neue wird.
 */
export const VERSION = 1

type Stand = Record<string, unknown>

/** `umbauten[1]` macht aus Version 1 die Version 2 und so weiter. */
const umbauten: Record<number, (alt: Stand) => Stand> = {}

export type Ablage = Pick<Storage, 'getItem' | 'setItem'>

function istObjekt(wert: unknown): wert is Stand {
  return typeof wert === 'object' && wert !== null && !Array.isArray(wert)
}

function einesVon(wert: unknown, erlaubt: readonly unknown[]): boolean {
  return erlaubt.includes(wert)
}

function istEvent(e: unknown): boolean {
  if (!istObjekt(e)) return false
  if (e.typ === 'geburtstag') return einesVon(e.alter, ['18-25', '26-45', '46+'])
  if (e.typ === 'firma') return einesVon(e.art, ['feier', 'arbeitstag'])
  return einesVon(e.typ, ['barhopping', 'silvester'])
}

const DERBHEITEN = ['harmlos', 'frech', 'derb']

function istEntwurf(e: unknown): boolean {
  if (!istObjekt(e)) return false
  const schrittPasst =
    e.schritt === 'event' ||
    (e.schritt === 'zusatz' && einesVon(e.typ, ['geburtstag', 'firma'])) ||
    (e.schritt === 'derbheit' && e.event !== null) ||
    (e.schritt === 'spieler' && e.event !== null && e.derbheit !== null)
  return (
    schrittPasst &&
    einesVon(e.typ, [null, 'geburtstag', 'barhopping', 'firma', 'silvester']) &&
    (e.event === null || istEvent(e.event)) &&
    (e.derbheit === null || einesVon(e.derbheit, DERBHEITEN)) &&
    Array.isArray(e.namen) &&
    e.namen.every((n) => typeof n === 'string')
  )
}

function istAbend(a: unknown): boolean {
  if (!istObjekt(a)) return false
  return (
    istEvent(a.event) &&
    einesVon(a.derbheit, DERBHEITEN) &&
    typeof a.begonnen === 'number' &&
    (a.beendet === null || typeof a.beendet === 'number') &&
    Array.isArray(a.spieler) &&
    a.spieler.every(
      (s) =>
        istObjekt(s) &&
        typeof s.id === 'string' &&
        typeof s.name === 'string' &&
        typeof s.pausiert === 'boolean',
    ) &&
    Array.isArray(a.wertungen) &&
    a.wertungen.every(
      (w) =>
        istObjekt(w) &&
        typeof w.id === 'string' &&
        typeof w.spielerId === 'string' &&
        typeof w.grund === 'string' &&
        Number.isFinite(w.punkte) &&
        typeof w.zeit === 'number',
    )
  )
}

export function verpacke(zustand: AppZustand): string {
  return JSON.stringify({ version: VERSION, zustand })
}

/** Liest einen gespeicherten Text. `null` heißt: unlesbar oder aus einer neueren App. */
export function entpacke(text: string): AppZustand | null {
  let paket: unknown
  try {
    paket = JSON.parse(text)
  } catch {
    return null
  }
  if (!istObjekt(paket) || !istObjekt(paket.zustand)) return null
  if (typeof paket.version !== 'number' || paket.version > VERSION) return null

  let stand = paket.zustand
  for (let v = paket.version; v < VERSION; v++) {
    const umbau = umbauten[v]
    if (!umbau) return null
    stand = umbau(stand)
  }
  if (!istEntwurf(stand.entwurf)) return null
  if (stand.abend !== null && !istAbend(stand.abend)) return null
  return stand as unknown as AppZustand
}

export function lade(ablage: Ablage): AppZustand {
  try {
    const text = ablage.getItem(SCHLUESSEL)
    if (text === null) return startZustand()
    const zustand = entpacke(text)
    if (zustand) return zustand
    ablage.setItem(SCHLUESSEL_UNLESBAR, text)
  } catch {
    // Speicher gesperrt, z. B. durch Browser-Einstellungen: Die App läuft trotzdem.
  }
  return startZustand()
}

/** Gibt zurück, ob das Speichern geklappt hat. */
export function sichere(ablage: Ablage, zustand: AppZustand): boolean {
  try {
    ablage.setItem(SCHLUESSEL, verpacke(zustand))
    return true
  } catch {
    return false
  }
}
