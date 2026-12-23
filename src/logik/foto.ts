import { linien, volleLinien } from './bingo'
import type { Abend, FotoEntwurf, FotoFund, FotoRunde, Punkte } from './typen'
import { MINUTE } from './zeit'
import { ausSaat, mische, ziehe } from './zufall'
import type { Vorschlag } from './zufall'

export const FOTO_SEITE = 3
export const FOTO_FELDER = FOTO_SEITE * FOTO_SEITE
export const MAX_FOTO_EINTRAEGE = 25

const FOTO_LINIEN = linien(FOTO_SEITE)
const PUNKTE_FUND = 1
export const PUNKTE_LINIE = 2

export function neuerFotoEntwurf(vorrat: readonly Vorschlag[], saat: number): FotoEntwurf {
  return {
    art: 'foto',
    eintraege: ziehe(vorrat, FOTO_FELDER, ausSaat(saat)).map((v) => v.text),
    limit: 30,
    einsatz: '',
  }
}

export function starteFoto(
  entwurf: FotoEntwurf,
  start: { id: string; saat: number; jetzt: number },
): FotoRunde | null {
  if (entwurf.eintraege.length < FOTO_FELDER) return null
  return {
    art: 'foto',
    id: start.id,
    einsatz: entwurf.einsatz.trim(),
    begonnen: start.jetzt,
    beendet: null,
    limit: entwurf.limit,
    felder: mische(entwurf.eintraege, ausSaat(start.saat)).slice(0, FOTO_FELDER),
    funde: [],
  }
}

export function fotoEnde(runde: FotoRunde): number | null {
  return runde.limit === 0 ? null : runde.begonnen + runde.limit * MINUTE
}

export function fotoLinien(runde: FotoRunde): (readonly number[])[] {
  return volleLinien(runde.felder, new Set(runde.funde.map((f) => f.feld)), FOTO_LINIEN)
}

/** 1 Punkt je Fund, dazu 2 für jede Reihe, die jemand damit vollmacht. */
export function fotoPunkte(runde: FotoRunde): Punkte[] {
  const summe = new Map<string, number>()
  const bisher = new Set<string>()
  let volle = 0
  for (const { feld, spielerId } of runde.funde) {
    bisher.add(feld)
    const jetzt = volleLinien(runde.felder, bisher, FOTO_LINIEN).length
    const punkte = PUNKTE_FUND + (jetzt - volle) * PUNKTE_LINIE
    volle = jetzt
    summe.set(spielerId, (summe.get(spielerId) ?? 0) + punkte)
  }
  return [...summe]
    .map(([spielerId, punkte]) => ({ spielerId, punkte }))
    .sort((a, b) => b.punkte - a.punkte)
}

/** Wer in dieser Runde vorn liegt, bei Gleichstand alle */
export function fotoSieger(runde: FotoRunde): string[] {
  const punkte = fotoPunkte(runde)
  return punkte.filter((p) => p.punkte === punkte[0]!.punkte).map((p) => p.spielerId)
}

/** Alle Fotos, die noch gebraucht werden. Der Rest kann vom Handy gelöscht werden. */
export function fotoIds(abend: Pick<Abend, 'runden'> | null): string[] {
  return (abend?.runden ?? []).flatMap((r) =>
    r.art === 'foto' ? r.funde.flatMap((f) => (f.fotoId ? [f.fotoId] : [])) : [],
  )
}

export type FotoAktion =
  | { art: 'fotoGefunden'; id: string; fund: FotoFund }
  | { art: 'fotoZurueck'; id: string; feld: string }

export function reduziereFoto(runde: FotoRunde, aktion: FotoAktion): FotoRunde {
  if (runde.beendet !== null) return runde
  if (aktion.art === 'fotoZurueck') {
    return { ...runde, funde: runde.funde.filter((f) => f.feld !== aktion.feld) }
  }
  const { fund } = aktion
  if (!runde.felder.includes(fund.feld) || runde.funde.some((f) => f.feld === fund.feld)) {
    return runde
  }
  return { ...runde, funde: [...runde.funde, fund] }
}
