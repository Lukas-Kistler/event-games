import { reduziereAufgaben, starteAufgaben } from './aufgaben'
import type { AufgabenAktion } from './aufgaben'
import { reduziereBingo, starteBingo } from './bingo'
import type { BingoAktion } from './bingo'
import { reduziereFoto, starteFoto } from './foto'
import type { FotoAktion } from './foto'
import { reduziereOdds, starteOdds } from './odds'
import type { OddsAktion } from './odds'
import { reduzierePrognose, startePrognosen } from './prognose'
import type { PrognoseAktion } from './prognose'
import { reduziereTopf, reduziereWoerter, starteWoerter } from './woerter'
import type { TopfAktion, WoerterAktion } from './woerter'
import {
  MAX_SPIELER,
  MIN_SPIELER,
  darfPausieren,
  istVoll,
  pruefeName,
  saeubereName,
} from './spieler'
import type {
  Abend,
  Ansicht,
  AppZustand,
  AufgabenEntwurf,
  BingoEntwurf,
  Derbheit,
  Entwurf,
  EventTyp,
  EventWahl,
  FotoEntwurf,
  OddsEntwurf,
  PrognoseEntwurf,
  Runde,
  Schritt,
  SpielEntwurf,
  WoerterEntwurf,
} from './typen'

/** Zeit und IDs kommen von außen, damit hier alles vorhersagbar und testbar bleibt. */
export type Aktion =
  | { art: 'eventGetippt'; typ: EventTyp }
  | { art: 'zusatzGewaehlt'; event: EventWahl }
  | { art: 'derbheitGewaehlt'; derbheit: Derbheit }
  | { art: 'nameDazu'; name: string }
  | { art: 'nameWeg'; name: string }
  | { art: 'zurueck' }
  | { art: 'abendStarten'; ids: readonly string[]; jetzt: number }
  | { art: 'derbheitGeaendert'; derbheit: Derbheit }
  | { art: 'spielerDazu'; id: string; name: string }
  | { art: 'spielerUmbenannt'; id: string; name: string }
  | { art: 'spielerPausiert'; id: string; pausiert: boolean }
  | { art: 'abendBeenden'; jetzt: number }
  | { art: 'weiterspielen' }
  | { art: 'neuerAbend' }
  | { art: 'gehe'; ansicht: Ansicht }
  | { art: 'spielVorbereiten'; entwurf: SpielEntwurf }
  /** Einfache Einstellungen eines Entwurfs wie Modus, Ende oder Einsatz */
  | {
      art: 'entwurfGeaendert'
      neu:
        | Partial<Omit<BingoEntwurf, 'art' | 'eintraege'>>
        | Partial<Omit<PrognoseEntwurf, 'art'>>
        | Partial<Omit<WoerterEntwurf, 'art' | 'woerter'>>
        | Partial<Omit<OddsEntwurf, 'art'>>
        | Partial<Omit<AufgabenEntwurf, 'art'>>
        | Partial<Omit<FotoEntwurf, 'art'>>
    }
  | { art: 'rundeStarten'; id: string; saat: number; jetzt: number }
  | { art: 'rundeBeenden'; id: string; jetzt: number }
  | { art: 'rundeWiederOeffnen'; id: string }
  | { art: 'rundeVerwerfen'; id: string }
  | BingoAktion
  | PrognoseAktion
  /** Löscht eine offene Prognose, ohne den Bildschirm zu wechseln. */
  | { art: 'prognoseWeg'; id: string }
  | TopfAktion
  | WoerterAktion
  | OddsAktion
  | AufgabenAktion
  | FotoAktion

export function leererEntwurf(namen: string[] = []): Entwurf {
  return { schritt: 'event', typ: null, event: null, derbheit: null, namen }
}

export function startZustand(): AppZustand {
  return { entwurf: leererEntwurf(), abend: null }
}

export function brauchtZusatz(typ: EventTyp | null): boolean {
  return typ === 'geburtstag' || typ === 'firma'
}

export function schrittDavor(entwurf: Entwurf): Schritt | null {
  switch (entwurf.schritt) {
    case 'event':
      return null
    case 'zusatz':
      return 'event'
    case 'derbheit':
      return brauchtZusatz(entwurf.typ) ? 'zusatz' : 'event'
    case 'spieler':
      return 'derbheit'
  }
}

export function kannStarten(entwurf: Entwurf): boolean {
  return (
    entwurf.event !== null &&
    entwurf.derbheit !== null &&
    entwurf.namen.length >= MIN_SPIELER &&
    entwurf.namen.length <= MAX_SPIELER
  )
}

function aendereEntwurf(z: AppZustand, neu: Partial<Entwurf>): AppZustand {
  return { ...z, entwurf: { ...z.entwurf, ...neu } }
}

/** Ändert nur einen laufenden Abend. Ohne Abend oder nach dem Ende passiert nichts. */
function aendereAbend(z: AppZustand, aendere: (a: Abend) => Abend): AppZustand {
  if (!z.abend || z.abend.beendet !== null) return z
  const abend = aendere(z.abend)
  return abend === z.abend ? z : { ...z, abend }
}

const einzeln = (runde: Runde | null): Runde[] => (runde ? [runde] : [])

function starte(
  abend: Abend,
  start: { id: string; saat: number; jetzt: number },
): Runde[] {
  switch (abend.entwurf?.art) {
    case 'bingo':
      return einzeln(starteBingo(abend.entwurf, abend, start))
    case 'prognose':
      return startePrognosen(abend.entwurf, abend, start)
    case 'woerter':
      return einzeln(starteWoerter(abend.entwurf, abend, start))
    case 'odds':
      return einzeln(starteOdds(abend.entwurf, abend, start))
    case 'aufgaben':
      return einzeln(starteAufgaben(abend.entwurf, abend, start))
    case 'foto':
      return einzeln(starteFoto(abend.entwurf, start))
    default:
      return []
  }
}

function aendereRunde(abend: Abend, id: string, aendere: (r: Runde) => Runde): Abend {
  return { ...abend, runden: abend.runden.map((r) => (r.id === id ? aendere(r) : r)) }
}

/** Prognosen und Odds enden mit einer Antwort. Wieder öffnen heißt dort, sie zurückzunehmen. */
function wiederOffen(runde: Runde): Runde {
  return runde.art === 'prognose' || runde.art === 'odds'
    ? { ...runde, beendet: null, ergebnis: null }
    : { ...runde, beendet: null }
}

export function reduziere(z: AppZustand, aktion: Aktion): AppZustand {
  switch (aktion.art) {
    case 'eventGetippt': {
      const { typ } = aktion
      if (typ === 'geburtstag' || typ === 'firma') {
        const event = z.entwurf.event?.typ === typ ? z.entwurf.event : null
        return aendereEntwurf(z, { typ, event, schritt: 'zusatz' })
      }
      return aendereEntwurf(z, { typ, event: { typ }, schritt: 'derbheit' })
    }

    case 'zusatzGewaehlt':
      return aendereEntwurf(z, {
        typ: aktion.event.typ,
        event: aktion.event,
        schritt: 'derbheit',
      })

    case 'derbheitGewaehlt':
      return aendereEntwurf(z, { derbheit: aktion.derbheit, schritt: 'spieler' })

    case 'nameDazu': {
      const { namen } = z.entwurf
      if (namen.length >= MAX_SPIELER || pruefeName(aktion.name, namen)) return z
      return aendereEntwurf(z, { namen: [...namen, saeubereName(aktion.name)] })
    }

    case 'nameWeg':
      return aendereEntwurf(z, { namen: z.entwurf.namen.filter((n) => n !== aktion.name) })

    case 'zurueck': {
      if (z.abend) return aendereAbend(z, (a) => ({ ...a, ansicht: { art: 'start' } }))
      const schritt = schrittDavor(z.entwurf)
      return schritt ? aendereEntwurf(z, { schritt }) : z
    }

    case 'abendStarten': {
      const { event, derbheit, namen } = z.entwurf
      if (z.abend || !event || !derbheit || !kannStarten(z.entwurf)) return z
      if (new Set(aktion.ids).size < namen.length) return z
      return {
        entwurf: leererEntwurf(),
        abend: {
          event,
          derbheit,
          spieler: namen.map((name, i) => ({ id: aktion.ids[i]!, name, pausiert: false })),
          runden: [],
          entwurf: null,
          ansicht: { art: 'start' },
          begonnen: aktion.jetzt,
          beendet: null,
        },
      }
    }

    case 'derbheitGeaendert':
      return aendereAbend(z, (a) => ({ ...a, derbheit: aktion.derbheit }))

    case 'spielerDazu':
      return aendereAbend(z, (a) => {
        const vergeben = a.spieler.map((s) => s.name)
        if (istVoll(a.spieler) || pruefeName(aktion.name, vergeben)) return a
        const neu = { id: aktion.id, name: saeubereName(aktion.name), pausiert: false }
        return { ...a, spieler: [...a.spieler, neu] }
      })

    case 'spielerUmbenannt':
      return aendereAbend(z, (a) => {
        const andere = a.spieler.filter((s) => s.id !== aktion.id).map((s) => s.name)
        if (pruefeName(aktion.name, andere)) return a
        const name = saeubereName(aktion.name)
        return { ...a, spieler: a.spieler.map((s) => (s.id === aktion.id ? { ...s, name } : s)) }
      })

    case 'spielerPausiert':
      return aendereAbend(z, (a) => {
        const ziel = a.spieler.find((s) => s.id === aktion.id)
        if (!ziel || ziel.pausiert === aktion.pausiert) return a
        if (aktion.pausiert ? !darfPausieren(a.spieler) : istVoll(a.spieler)) return a
        return {
          ...a,
          spieler: a.spieler.map((s) =>
            s.id === aktion.id ? { ...s, pausiert: aktion.pausiert } : s,
          ),
        }
      })

    case 'abendBeenden':
      return aendereAbend(z, (a) => ({
        ...a,
        ansicht: { art: 'start' },
        beendet: aktion.jetzt,
      }))

    case 'weiterspielen':
      return z.abend ? { ...z, abend: { ...z.abend, beendet: null } } : z

    case 'neuerAbend':
      // Meist spielt dieselbe Runde wieder, deshalb bleiben die Namen stehen.
      if (!z.abend || z.abend.beendet === null) return z
      return {
        entwurf: leererEntwurf(
          z.abend.spieler.map((s) => s.name).slice(0, MAX_SPIELER),
        ),
        abend: null,
      }

    case 'gehe':
      return aendereAbend(z, (a) => ({ ...a, ansicht: aktion.ansicht }))

    case 'spielVorbereiten':
      return aendereAbend(z, (a) => ({
        ...a,
        // Wer zwischendurch zurückgegangen ist, findet seinen Entwurf wieder vor.
        entwurf: a.entwurf?.art === aktion.entwurf.art ? a.entwurf : aktion.entwurf,
        ansicht: { art: 'entwurf' },
      }))

    case 'entwurfGeaendert':
      return aendereAbend(z, (a) =>
        a.entwurf ? { ...a, entwurf: { ...a.entwurf, ...aktion.neu } as SpielEntwurf } : a,
      )

    case 'rundeStarten':
      return aendereAbend(z, (a) => {
        const [runde, ...weitere] = starte(a, aktion)
        if (!runde || a.runden.some((r) => r.id === runde.id)) return a
        return {
          ...a,
          runden: [...a.runden, runde, ...weitere],
          entwurf: null,
          ansicht:
            runde.art === 'prognose' ? { art: 'prognosen' } : { art: 'runde', id: runde.id },
        }
      })

    case 'rundeBeenden':
      return aendereAbend(z, (a) => 
        aendereRunde(a, aktion.id, (r) => ({ ...r, beendet: aktion.jetzt })),
      )

    case 'rundeWiederOeffnen':
      return aendereAbend(z, (a) => aendereRunde(a, aktion.id, wiederOffen))

    case 'rundeVerwerfen':
      return aendereAbend(z, (a) => ({
        ...a,
        runden: a.runden.filter((r) => r.id !== aktion.id),
        ansicht: { art: 'start' },
      }))

    case 'prognoseWeg':
      return aendereAbend(z, (a) => ({
        ...a,
        runden: a.runden.filter((r) => r.id !== aktion.id || r.beendet !== null),
      }))

    case 'prognoseGetippt':
    case 'prognoseOhne':
    case 'prognoseAufgeloest':
      return aendereAbend(z, (a) =>
        aendereRunde(a, aktion.id, (r) => (r.art === 'prognose' ? reduzierePrognose(r, aktion) : r)),
      )

    case 'wortDazu':
    case 'wortGeaendert':
    case 'wortWeg':
      return aendereAbend(z, (a) =>
        a.entwurf?.art === 'woerter' ? { ...a, entwurf: reduziereTopf(a.entwurf, aktion) } : a,
      )

    case 'wortGetauscht':
    case 'wortWeitergegeben':
    case 'woerterLos':
    case 'wortErgebnis':
      return aendereAbend(z, (a) =>
        aendereRunde(a, aktion.id, (r) => (r.art === 'woerter' ? reduziereWoerter(r, aktion) : r)),
      )

    case 'oddsChance':
    case 'oddsZahl':
    case 'oddsNochmal':
    case 'oddsErgebnis':
      return aendereAbend(z, (a) =>
        aendereRunde(a, aktion.id, (r) => (r.art === 'odds' ? reduziereOdds(r, aktion) : r)),
      )

    case 'aufgabeGetauscht':
    case 'aufgabeErgebnis':
      return aendereAbend(z, (a) =>
        aendereRunde(a, aktion.id, (r) =>
          r.art === 'aufgaben' ? reduziereAufgaben(r, aktion) : r,
        ),
      )

    case 'fotoGefunden':
    case 'fotoZurueck':
      return aendereAbend(z, (a) =>
        aendereRunde(a, aktion.id, (r) => (r.art === 'foto' ? reduziereFoto(r, aktion) : r)),
      )

    default:
      return aendereAbend(z, (a) => reduziereBingo(a, aktion))
  }
}
