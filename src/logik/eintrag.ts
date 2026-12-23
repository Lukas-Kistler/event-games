/** Regeln für Texte, die die Gruppe selbst eintippt */
export const MAX_EINTRAGSLAENGE = 48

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
