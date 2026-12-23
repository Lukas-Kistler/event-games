import { useState } from 'react'
import type { Runde, Spieler } from '../logik/typen'
import { rundenTitel, standText } from './rundenText'

/** So viele stehen auf der Startseite, bevor man die Liste aufklappt. */
const KURZ = 3

/** Beendete Runden mit Ergebnis und Einsatz, die neueste zuerst */
export function GespielteRunden({
  titel,
  runden,
  spieler,
  onRunde,
}: {
  titel: string
  runden: readonly Runde[]
  spieler: readonly Spieler[]
  /** Fehlt nach dem Abend, dann sind die Runden nur zum Lesen da. */
  onRunde?: (id: string) => void
}) {
  const [alle, setAlle] = useState(!onRunde)
  const neueste = runden.toReversed()
  if (runden.length === 0) return null
  return (
    <section>
      <h2>{titel}</h2>
      <ul className="gespielt">
        {(alle ? neueste : neueste.slice(0, KURZ)).map((r) => {
          const inhalt = (
            <>
              <span>{rundenTitel(r)}</span>
              <strong>{standText(r, spieler, r.beendet ?? 0)}</strong>
              {r.einsatz && <small>Einsatz: {r.einsatz}</small>}
            </>
          )
          return (
            <li key={r.id}>
              {onRunde ? <button onClick={() => onRunde(r.id)}>{inhalt}</button> : inhalt}
            </li>
          )
        })}
      </ul>
      {!alle && runden.length > KURZ && (
        <button className="knopf text" onClick={() => setAlle(true)}>
          Alle {runden.length} zeigen
        </button>
      )}
    </section>
  )
}
