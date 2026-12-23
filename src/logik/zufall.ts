import type { Derbheit } from './typen'

/** Liefert Zahlen von 0 bis unter 1, wie Math.random. */
export type Zufall = () => number

/**
 * Macht aus einer Startzahl eine feste Folge von Zufallszahlen (Mulberry32).
 * Die Oberfläche würfelt die Startzahl, die Spiellogik bleibt vorhersagbar.
 */
export function ausSaat(saat: number): Zufall {
  let a = saat >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Neue Liste in zufälliger Reihenfolge (Fisher-Yates). */
export function mische<T>(liste: readonly T[], zufall: Zufall): T[] {
  const neu = [...liste]
  for (let i = neu.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1))
    ;[neu[i], neu[j]] = [neu[j]!, neu[i]!]
  }
  return neu
}

export interface Vorschlag {
  text: string
  derbheit: Derbheit
}

/**
 * Zieht reihum aus jeder Derbheit. Sonst gingen die wenigen derben Einträge
 * zwischen den vielen harmlosen unter, obwohl die Gruppe „derb“ gewählt hat.
 */
export function ziehe<T extends { derbheit: Derbheit }>(
  vorrat: readonly T[],
  anzahl: number,
  zufall: Zufall,
): T[] {
  const stapel = (['harmlos', 'frech', 'derb'] as const)
    .map((d) => mische(vorrat.filter((v) => v.derbheit === d), zufall))
    .filter((s) => s.length > 0)
  const gezogen: T[] = []
  for (let runde = 0; gezogen.length < anzahl; runde++) {
    const uebrig = stapel.filter((s) => s.length > runde)
    if (uebrig.length === 0) break
    for (const s of uebrig) if (gezogen.length < anzahl) gezogen.push(s[runde]!)
  }
  return mische(gezogen, zufall)
}
