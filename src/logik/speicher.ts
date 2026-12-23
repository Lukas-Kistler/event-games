import { FELDER } from './bingo'
import { FOTO_FELDER } from './foto'
import {
  eines,
  istObjekt,
  liste,
  objekt,
  oderNull,
  text,
  wahrheit,
  wert,
  zahl,
} from './pruefer'
import { brauchtZusatz, startZustand } from './zustand'
import type { AppZustand, Entwurf } from './typen'

export const SCHLUESSEL = 'event-games'
/** Ein Stand, den die App nicht lesen kann, wird hier aufgehoben statt gelöscht. */
export const SCHLUESSEL_UNLESBAR = 'event-games-unlesbar'

/**
 * Bei jeder Änderung am Aufbau von AppZustand um 1 erhöhen und unten in
 * `umbauten` eintragen, wie aus dem alten Stand der neue wird.
 */
export const VERSION = 3

type Stand = Record<string, unknown>

/** `umbauten[1]` macht aus Version 1 die Version 2 und so weiter. */
const umbauten: Record<number, (alt: Stand) => Stand> = {
  // Version 1 kannte noch keine Spiele, nur leere Wertungen.
  1: (alt) => {
    if (!istObjekt(alt.abend)) return alt
    const { wertungen: _, ...abend } = alt.abend
    return {
      ...alt,
      abend: { ...abend, runden: [], entwurf: null, ansicht: { art: 'start' } },
    }
  },
  // Bis Version 2 wurde immer nur eine Prognose auf einmal vorbereitet.
  2: (alt) => {
    const { abend } = alt
    if (!istObjekt(abend) || !istObjekt(abend.entwurf) || abend.entwurf.art !== 'prognose') {
      return alt
    }
    const { frage, typ, ...rest } = abend.entwurf
    return {
      ...alt,
      abend: { ...abend, entwurf: { ...rest, fragen: frage ? [{ text: frage, typ }] : [] } },
    }
  },
}

export type Ablage = Pick<Storage, 'getItem' | 'setItem'>

const event = eines(
  objekt({ typ: wert('geburtstag'), alter: wert('18-25', '26-45', '46+') }),
  objekt({ typ: wert('firma'), art: wert('feier', 'arbeitstag') }),
  objekt({ typ: wert('hochzeit', 'barhopping', 'freunde', 'silvester') }),
)
const derbheit = wert('harmlos', 'frech', 'derb')

const formEntwurf = objekt({
  schritt: wert('event', 'zusatz', 'derbheit', 'spieler'),
  typ: wert(null, 'geburtstag', 'hochzeit', 'barhopping', 'freunde', 'firma', 'silvester'),
  event: oderNull(event),
  derbheit: oderNull(derbheit),
  namen: liste(text),
})

function istEntwurf(e: unknown): boolean {
  if (!formEntwurf(e)) return false
  const { schritt, typ, event, derbheit } = e as Entwurf
  switch (schritt) {
    case 'event':
      return true
    case 'zusatz':
      return brauchtZusatz(typ)
    case 'derbheit':
      return event !== null
    case 'spieler':
      return event !== null && derbheit !== null
  }
}

const runde = { id: text, einsatz: text, begonnen: zahl, beendet: oderNull(zahl) }

const bingoRunde = objekt({
  ...runde,
  art: wert('bingo'),
  modus: wert('einzeln', 'gemeinsam'),
  eintraege: liste(text),
  karten: liste(
    objekt({
      spielerId: oderNull(text),
      felder: (w) => liste(text)(w) && (w as string[]).length === FELDER,
    }),
  ),
  markiert: liste(objekt({ eintrag: text, zeit: zahl })),
  weiter: wahrheit,
  ziel: oderNull(objekt({ linien: zahl, ende: zahl, teilnehmer: liste(text) })),
})

const bingoEntwurf = objekt({
  art: wert('bingo'),
  modus: wert('einzeln', 'gemeinsam'),
  eintraege: liste(text),
  linien: zahl,
  ende: text,
  einsatz: text,
})

const typ = wert('jaNein', 'uhrzeit')
const tipp = eines(wert('ja', 'nie'), zahl)

const prognoseRunde = objekt({
  ...runde,
  art: wert('prognose'),
  typ,
  frage: text,
  ende: oderNull(zahl),
  teilnehmer: liste(text),
  tipps: liste(objekt({ spielerId: text, tipp })),
  ergebnis: oderNull(tipp),
})

const prognoseEntwurf = objekt({
  art: wert('prognose'),
  fragen: liste(objekt({ text, typ })),
  ende: text,
  einsatz: text,
})

const wort = objekt({
  text,
  stufe: wert('leicht', 'mittel', 'schwer'),
  von: oderNull(text),
})
const pruefung = wert('vertrauen', 'mitspieler')

const woerterRunde = objekt({
  ...runde,
  art: wert('woerter'),
  pruefung,
  limit: zahl,
  aufgaben: liste(
    objekt({
      spielerId: text,
      wort,
      getauscht: wahrheit,
      zeugeId: oderNull(text),
      ergebnis: wert('geschafft', 'aufgeflogen', null),
    }),
  ),
  vorrat: liste(wort),
  station: zahl,
  gestartet: oderNull(zahl),
})

const woerterEntwurf = objekt({
  art: wert('woerter'),
  pruefung,
  limit: zahl,
  woerter: liste(wort),
  einsatz: text,
})

const oddsRunde = objekt({
  ...runde,
  art: wert('odds'),
  mutprobe: text,
  von: text,
  fuer: text,
  bis: oderNull(zahl),
  zahlFuer: oderNull(zahl),
  zahlVon: oderNull(zahl),
  ergebnis: wert('gemacht', 'gekniffen', null),
})
const oddsEntwurf = objekt({ art: wert('odds'), mutprobe: text, von: text, fuer: text })

const aufgabe = objekt({ text, punkte: zahl })
const aufgabenRunde = objekt({
  ...runde,
  art: wert('aufgaben'),
  limit: zahl,
  zettel: liste(
    objekt({
      spielerId: text,
      aufgabe,
      getauscht: wahrheit,
      ergebnis: wert('geschafft', 'gekniffen', null),
    }),
  ),
  vorrat: liste(aufgabe),
})
const aufgabenEntwurf = objekt({
  art: wert('aufgaben'),
  limit: zahl,
  eigene: liste(aufgabe),
  topf: liste(aufgabe),
  einsatz: text,
})

const fotoRunde = objekt({
  ...runde,
  art: wert('foto'),
  limit: zahl,
  felder: (w) => liste(text)(w) && (w as string[]).length === FOTO_FELDER,
  funde: liste(objekt({ feld: text, spielerId: text, fotoId: oderNull(text) })),
})
const fotoEntwurf = objekt({
  art: wert('foto'),
  eintraege: liste(text),
  limit: zahl,
  einsatz: text,
})

const abend = objekt({
  event,
  derbheit,
  spieler: liste(objekt({ id: text, name: text, pausiert: wahrheit })),
  runden: liste(
    eines(bingoRunde, prognoseRunde, woerterRunde, oddsRunde, aufgabenRunde, fotoRunde),
  ),
  entwurf: oderNull(
    eines(
      bingoEntwurf,
      prognoseEntwurf,
      woerterEntwurf,
      oddsEntwurf,
      aufgabenEntwurf,
      fotoEntwurf,
    ),
  ),
  ansicht: eines(
    objekt({ art: wert('start', 'entwurf', 'prognosen') }),
    objekt({ art: wert('runde'), id: text }),
  ),
  begonnen: zahl,
  beendet: oderNull(zahl),
})

export function verpacke(zustand: AppZustand): string {
  return JSON.stringify({ version: VERSION, zustand })
}

/** Liest einen gespeicherten Text. `null` heißt: unlesbar oder aus einer neueren App. */
export function entpacke(inhalt: string): AppZustand | null {
  let paket: unknown
  try {
    paket = JSON.parse(inhalt)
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
  if (!oderNull(abend)(stand.abend)) return null
  return stand as unknown as AppZustand
}

export function lade(ablage: Ablage): AppZustand {
  try {
    const inhalt = ablage.getItem(SCHLUESSEL)
    if (inhalt === null) return startZustand()
    const zustand = entpacke(inhalt)
    if (zustand) return zustand
    ablage.setItem(SCHLUESSEL_UNLESBAR, inhalt)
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
