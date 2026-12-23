import type { Spieler } from './typen'

export const MIN_SPIELER = 2
export const MAX_SPIELER = 10
export const MAX_NAMENSLAENGE = 16

export type NamensFehler = 'leer' | 'doppelt' | 'voll'

export function saeubereName(roh: string): string {
  const name = roh.normalize('NFC').replace(/\s+/g, ' ').trim()
  // Array.from zerlegt nach Zeichen, damit Emojis nicht in der Mitte zerschnitten werden.
  return Array.from(name).slice(0, MAX_NAMENSLAENGE).join('').trim()
}

function gleich(a: string, b: string): boolean {
  return a.toLocaleLowerCase('de') === b.toLocaleLowerCase('de')
}

/** Prüft einen Namen gegen die Namen, die schon vergeben sind. `null` heißt: passt. */
export function pruefeName(roh: string, vergeben: readonly string[]): NamensFehler | null {
  const name = saeubereName(roh)
  if (name === '') return 'leer'
  if (vergeben.some((v) => gleich(v, name))) return 'doppelt'
  return null
}

export function aktive(spieler: readonly Spieler[]): Spieler[] {
  return spieler.filter((s) => !s.pausiert)
}

export function darfPausieren(spieler: readonly Spieler[]): boolean {
  return aktive(spieler).length > MIN_SPIELER
}

export function istVoll(spieler: readonly Spieler[]): boolean {
  return aktive(spieler).length >= MAX_SPIELER
}
