import { pruefeEintrag, saeubereEintrag } from './eintrag'
import { aktive } from './spieler'
import type {
  Abend,
  Aufgabe,
  AufgabenEntwurf,
  AufgabenRunde,
  Derbheit,
  Punkte,
  Spieler,
} from './typen'
import { MINUTE } from './zeit'
import { ausSaat, mische, ziehe } from './zufall'
import type { Vorschlag } from './zufall'

export const MAX_AUFGABE = 90
/** Reicht auch zu zehnt, wenn jeder einmal tauscht. */
const IM_TOPF = 24
/** Je mehr Mut es braucht, desto mehr Punkte. */
export const AUFGABEN_PUNKTE: Record<Derbheit, number> = { harmlos: 1, frech: 2, derb: 3 }

export function neuerAufgabenEntwurf(
  vorrat: readonly Vorschlag[],
  abend: Pick<Abend, 'runden'>,
  saat: number,
): AufgabenEntwurf {
  const benutzt = new Set(
    abend.runden.flatMap((r) => (r.art === 'aufgaben' ? r.zettel.map((z) => z.aufgabe.text) : [])),
  )
  const frei = vorrat.filter((v) => !benutzt.has(v.text))
  // Nach vielen Runden darf sich etwas wiederholen, bevor der Topf zu leer wird.
  const topf = ziehe(frei.length >= IM_TOPF ? frei : vorrat, IM_TOPF, ausSaat(saat))
  return {
    art: 'aufgaben',
    limit: 30,
    eigene: [],
    topf: topf.map((v) => ({ text: v.text, punkte: AUFGABEN_PUNKTE[v.derbheit] })),
    einsatz: '',
  }
}

export function kannAufgabenStarten(entwurf: AufgabenEntwurf, spieler: readonly Spieler[]) {
  return entwurf.eigene.length + entwurf.topf.length >= aktive(spieler).length
}

export function starteAufgaben(
  entwurf: AufgabenEntwurf,
  abend: Abend,
  start: { id: string; saat: number; jetzt: number },
): AufgabenRunde | null {
  if (!kannAufgabenStarten(entwurf, abend.spieler)) return null
  const zufall = ausSaat(start.saat)
  const ids = aktive(abend.spieler).map((s) => s.id)
  // Eigene Aufgaben sind sicher dabei. Wer welche bekommt, bleibt Zufall.
  const reihe = [...mische(entwurf.eigene, zufall), ...mische(entwurf.topf, zufall)]
  const verteilt = mische(reihe.slice(0, ids.length), zufall)
  return {
    art: 'aufgaben',
    id: start.id,
    einsatz: entwurf.einsatz.trim(),
    begonnen: start.jetzt,
    beendet: null,
    limit: entwurf.limit,
    zettel: ids.map((spielerId, i) => ({
      spielerId,
      aufgabe: verteilt[i]!,
      getauscht: false,
      ergebnis: null,
    })),
    vorrat: reihe.slice(ids.length),
  }
}

export function aufgabenEnde(runde: AufgabenRunde): number | null {
  return runde.limit === 0 ? null : runde.begonnen + runde.limit * MINUTE
}

export function aufgabenPunkte(runde: AufgabenRunde): Punkte[] {
  return runde.zettel
    .filter((z) => z.ergebnis === 'geschafft')
    .map((z) => ({ spielerId: z.spielerId, punkte: z.aufgabe.punkte }))
}

export function mitEigener(entwurf: AufgabenEntwurf, neu: Aufgabe): Aufgabe[] {
  const alle = [...entwurf.eigene, ...entwurf.topf].map((a) => a.text)
  if (pruefeEintrag(neu.text, alle)) return entwurf.eigene
  return [...entwurf.eigene, { ...neu, text: saeubereEintrag(neu.text, MAX_AUFGABE) }]
}

export type AufgabenAktion =
  | { art: 'aufgabeGetauscht'; id: string; spielerId: string }
  | {
      art: 'aufgabeErgebnis'
      id: string
      spielerId: string
      ergebnis: AufgabenRunde['zettel'][number]['ergebnis']
    }

export function reduziereAufgaben(runde: AufgabenRunde, aktion: AufgabenAktion): AufgabenRunde {
  if (runde.beendet !== null) return runde
  const zettel = runde.zettel.find((z) => z.spielerId === aktion.spielerId)
  if (!zettel) return runde
  const aendere = (neu: Partial<typeof zettel>) =>
    runde.zettel.map((z) => (z === zettel ? { ...z, ...neu } : z))

  if (aktion.art === 'aufgabeErgebnis') {
    return { ...runde, zettel: aendere({ ergebnis: aktion.ergebnis }) }
  }
  const [aufgabe, ...vorrat] = runde.vorrat
  if (zettel.getauscht || zettel.ergebnis !== null || !aufgabe) return runde
  return { ...runde, vorrat, zettel: aendere({ aufgabe, getauscht: true }) }
}
