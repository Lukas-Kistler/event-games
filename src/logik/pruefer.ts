/** Kleine Bausteine, um gespeicherte Daten zu prüfen, bevor die App ihnen vertraut. */
export type Pruefer = (wert: unknown) => boolean

export const text: Pruefer = (w) => typeof w === 'string'
export const zahl: Pruefer = (w) => typeof w === 'number' && Number.isFinite(w)
export const wahrheit: Pruefer = (w) => typeof w === 'boolean'

export const wert =
  (...erlaubt: unknown[]): Pruefer =>
  (w) =>
    erlaubt.includes(w)

export const eines =
  (...pruefer: Pruefer[]): Pruefer =>
  (w) =>
    pruefer.some((p) => p(w))

export const oderNull = (p: Pruefer): Pruefer => eines(wert(null), p)

export const liste =
  (p: Pruefer): Pruefer =>
  (w) =>
    Array.isArray(w) && w.every(p)

export function istObjekt(w: unknown): w is Record<string, unknown> {
  return typeof w === 'object' && w !== null && !Array.isArray(w)
}

export const objekt =
  (felder: Record<string, Pruefer>): Pruefer =>
  (w) =>
    istObjekt(w) && Object.entries(felder).every(([name, p]) => p(w[name]))
