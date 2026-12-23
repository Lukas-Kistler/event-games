import type { Dispatch } from 'react'
import { prognosePunkte } from '../../logik/prognose'
import type { PrognoseRunde, Spieler } from '../../logik/typen'
import type { Aktion } from '../../logik/zustand'
import { RundenErgebnis } from '../RundenErgebnis'
import { ergebnisText, prognoseErgebnis } from '../rundenText'
import { Tipps } from './Tipps'

/** Eine aufgelöste Prognose zum Nachschauen */
export function PrognoseErgebnis({
  runde,
  ...rest
}: {
  runde: PrognoseRunde
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  zurueck: () => void
  onNochmal: () => void
  onLoeschen: () => void
}) {
  return (
    <RundenErgebnis
      titel={`${prognoseErgebnis(runde, rest.spieler)}!`}
      runde={runde}
      punkte={prognosePunkte(runde)}
      {...rest}
    >
      <div>
        <p>{runde.frage}</p>
        <p className="gross">{ergebnisText(runde)}</p>
      </div>
      <Tipps runde={runde} spieler={rest.spieler} />
    </RundenErgebnis>
  )
}
