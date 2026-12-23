import { pruefeEintrag, saeubereEintrag } from './eintrag'
import { aktive } from './spieler'
import type {
  Abend,
  Punkte,
  Stufe,
  WoerterEntwurf,
  WoerterRunde,
  Wort,
  WortAufgabe,
} from './typen'
import { MINUTE } from './zeit'
import { ausSaat, mische } from './zufall'
import type { Zufall } from './zufall'

export const WORT_PUNKTE: Record<Stufe, number> = { leicht: 1, mittel: 2, schwer: 3 }
export const LIMITS = [15, 30, 60]
/** Reicht auch zu zehnt, wenn jeder einmal tauscht. */
const JE_STUFE = 8
export const MAX_WOERTER = 60

/** Legt neue Wörter in den Topf. Was am selben Abend schon dran war, bleibt draußen. */
export function neuerWoerterEntwurf(
  vorrat: Record<Stufe, readonly string[]>,
  abend: Pick<Abend, 'runden'>,
  saat: number,
): WoerterEntwurf {
  const zufall = ausSaat(saat)
  const benutzt = new Set(
    abend.runden.flatMap((r) => (r.art === 'woerter' ? r.aufgaben.map((a) => a.wort.text) : [])),
  )
  const woerter = (['leicht', 'mittel', 'schwer'] as const).flatMap((stufe) =>
    mische(vorrat[stufe].filter((w) => !benutzt.has(w)), zufall)
      .slice(0, JE_STUFE)
      .map((text): Wort => ({ text, stufe, von: null })),
  )
  return { art: 'woerter', pruefung: 'vertrauen', limit: 30, woerter, einsatz: '' }
}

export function kannWoerterStarten(entwurf: WoerterEntwurf, spieler: Abend['spieler']): boolean {
  return entwurf.woerter.length >= aktive(spieler).length
}

/**
 * Gibt jedem ein Wort, das er nicht selbst eingetragen hat, soweit das aufgeht.
 * Früher stehende Wörter kommen zuerst dran. Hat ein Wort keinen freien Platz,
 * darf es jemanden verdrängen, für den es noch ein anderes gibt.
 */
export function teileZu(
  woerter: readonly Wort[],
  spieler: readonly string[],
): { zugeteilt: Wort[]; rest: Wort[] } {
  const hat = new Map<string, Wort>()

  const gibt = (wort: Wort, gefragt: Set<string>): boolean => {
    for (const id of spieler) {
      if (wort.von === id || gefragt.has(id)) continue
      gefragt.add(id)
      const bisher = hat.get(id)
      if (!bisher || gibt(bisher, gefragt)) {
        hat.set(id, wort)
        return true
      }
    }
    return false
  }
  for (const wort of woerter) {
    if (hat.size === spieler.length) break
    gibt(wort, new Set())
  }

  const vergeben = new Set(hat.values())
  const rest = woerter.filter((w) => !vergeben.has(w))
  const zugeteilt = spieler.map((id) => hat.get(id) ?? rest.shift()!)
  return { zugeteilt, rest }
}

/** Eigene Wörter der Gruppe kommen vor den Vorschlägen dran, sonst gingen sie im Topf unter. */
function mischeTopf(woerter: readonly Wort[], zufall: Zufall): Wort[] {
  const gemischt = mische(woerter, zufall)
  return [...gemischt.filter((w) => w.von !== null), ...gemischt.filter((w) => w.von === null)]
}

export function starteWoerter(
  entwurf: WoerterEntwurf,
  abend: Abend,
  start: { id: string; saat: number; jetzt: number },
): WoerterRunde | null {
  if (!kannWoerterStarten(entwurf, abend.spieler)) return null
  const zufall = ausSaat(start.saat)
  const mitZeugen = entwurf.pruefung === 'mitspieler'
  const ids = aktive(abend.spieler).map((s) => s.id)
  // Mit Zeugen wandert das Handy im Kreis: Jeder ist Zeuge für den, der direkt vor ihm dran war.
  const reihe = mitZeugen ? mische(ids, zufall) : ids
  const { zugeteilt, rest } = teileZu(mischeTopf(entwurf.woerter, zufall), reihe)
  return {
    art: 'woerter',
    id: start.id,
    einsatz: entwurf.einsatz.trim(),
    begonnen: start.jetzt,
    beendet: null,
    pruefung: entwurf.pruefung,
    limit: entwurf.limit,
    aufgaben: reihe.map((spielerId, i) => ({
      spielerId,
      wort: zugeteilt[i]!,
      getauscht: false,
      zeugeId: mitZeugen ? reihe[(i + 1) % reihe.length]! : null,
      ergebnis: null,
    })),
    vorrat: rest,
    station: 0,
    gestartet: null,
  }
}

/** Was jemand an einer Station zu sehen bekommt */
export interface Station {
  spielerId: string
  eigenes: WortAufgabe | null
  alsZeuge: WortAufgabe | null
}

/**
 * Wer das Handy gerade bekommt. `null`, wenn alle durch sind. Mit Zeugen ist der
 * Erste am Schluss noch einmal dran, denn das letzte Wort gab es vorher noch nicht.
 */
export function station(runde: WoerterRunde): Station | null {
  const { aufgaben, station: i, pruefung } = runde
  if (pruefung === 'vertrauen') {
    const eigenes = aufgaben[i]
    return eigenes ? { spielerId: eigenes.spielerId, eigenes, alsZeuge: null } : null
  }
  if (i > aufgaben.length) return null
  return {
    spielerId: aufgaben[i % aufgaben.length]!.spielerId,
    eigenes: aufgaben[i] ?? null,
    alsZeuge: aufgaben[i - 1] ?? null,
  }
}

export function stationen(runde: WoerterRunde): number {
  return runde.aufgaben.length + (runde.pruefung === 'mitspieler' ? 1 : 0)
}

/** Das Wort, das man beim Tauschen bekäme, möglichst kein selbst eingetragenes */
function tauschwort(runde: WoerterRunde, spielerId: string): Wort | undefined {
  return runde.vorrat.find((w) => w.von !== spielerId) ?? runde.vorrat[0]
}

export function kannTauschen(runde: WoerterRunde, aufgabe: WortAufgabe): boolean {
  return !aufgabe.getauscht && runde.vorrat.length > 0
}

export function woerterEnde(runde: WoerterRunde): number | null {
  if (runde.gestartet === null || runde.limit === 0) return null
  return runde.gestartet + runde.limit * MINUTE
}

export function woerterPunkte(runde: WoerterRunde): Punkte[] {
  return runde.aufgaben
    .filter((a) => a.ergebnis === 'geschafft')
    .map((a) => ({ spielerId: a.spielerId, punkte: WORT_PUNKTE[a.wort.stufe] }))
}

export type TopfAktion =
  | { art: 'wortDazu'; wort: Wort }
  | { art: 'wortGeaendert'; alt: string; neu: Wort }
  | { art: 'wortWeg'; text: string }

export function reduziereTopf(entwurf: WoerterEntwurf, aktion: TopfAktion): WoerterEntwurf {
  const { woerter } = entwurf
  const sauber = (w: Wort): Wort => ({ ...w, text: saeubereEintrag(w.text) })
  const texte = woerter.map((w) => w.text)

  switch (aktion.art) {
    case 'wortDazu':
      if (woerter.length >= MAX_WOERTER || pruefeEintrag(aktion.wort.text, texte)) return entwurf
      return { ...entwurf, woerter: [sauber(aktion.wort), ...woerter] }
    case 'wortGeaendert':
      if (pruefeEintrag(aktion.neu.text, texte.filter((t) => t !== aktion.alt))) return entwurf
      return {
        ...entwurf,
        woerter: woerter.map((w) => (w.text === aktion.alt ? sauber(aktion.neu) : w)),
      }
    case 'wortWeg':
      return { ...entwurf, woerter: woerter.filter((w) => w.text !== aktion.text) }
  }
}

export type WoerterAktion =
  /** Tauscht das Wort der Person, die gerade das Handy hat. */
  | { art: 'wortGetauscht'; id: string }
  | { art: 'wortWeitergegeben'; id: string }
  | { art: 'woerterLos'; id: string; jetzt: number }
  | { art: 'wortErgebnis'; id: string; spielerId: string; ergebnis: WortAufgabe['ergebnis'] }

export function reduziereWoerter(runde: WoerterRunde, aktion: WoerterAktion): WoerterRunde {
  if (runde.beendet !== null) return runde
  const hier = station(runde)

  switch (aktion.art) {
    case 'wortGetauscht': {
      const eigenes = hier?.eigenes
      if (!eigenes || !kannTauschen(runde, eigenes)) return runde
      const wort = tauschwort(runde, eigenes.spielerId)!
      return {
        ...runde,
        vorrat: runde.vorrat.filter((w) => w !== wort),
        aufgaben: runde.aufgaben.map((a) => (a === eigenes ? { ...a, wort, getauscht: true } : a)),
      }
    }
    case 'wortWeitergegeben':
      return hier ? { ...runde, station: runde.station + 1 } : runde
    case 'woerterLos':
      return hier || runde.gestartet !== null ? runde : { ...runde, gestartet: aktion.jetzt }
    case 'wortErgebnis':
      if (runde.gestartet === null) return runde
      return {
        ...runde,
        aufgaben: runde.aufgaben.map((a) =>
          a.spielerId === aktion.spielerId ? { ...a, ergebnis: aktion.ergebnis } : a,
        ),
      }
  }
}
