import { useState } from 'react'
import type { Dispatch, ReactNode } from 'react'
import type { Punkte, Runde, Spieler } from '../logik/typen'
import type { Aktion } from '../logik/zustand'
import { Punkte as PunkteBild } from '../stil/Punkte'
import { Blatt } from './Blatt'
import { Schirm } from './Schirm'

/** Der Bildschirm nach jeder Runde: wer Punkte hat und worum es ging. */
export function RundenErgebnis({
  titel,
  runde,
  punkte,
  spieler,
  tu,
  zurueck,
  onNochmal,
  onLoeschen,
  children,
}: {
  titel: string
  runde: Runde
  punkte: readonly Punkte[]
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  zurueck: () => void
  onNochmal: () => void
  onLoeschen: () => void
  children?: ReactNode
}) {
  const [fragt, setFragt] = useState(false)

  return (
    <Schirm titel={titel} zurueck="Zum Abend" onZurueck={zurueck}>
      {children}
      {punkte.length > 0 && (
        <ul className="rangliste">
          {punkte.map((p) => (
            <li key={p.spielerId}>
              <span className="rang-name">
                {spieler.find((s) => s.id === p.spielerId)?.name}
              </span>
              <PunkteBild anzahl={p.punkte} />
              <span className="rang-punkte">
                <span aria-hidden="true">+</span>
                {p.punkte}
                <span className="nur-vorlesen"> Punkte</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {runde.einsatz && (
        <section className="einsatz">
          <h2>Der Einsatz</h2>
          <p>{runde.einsatz}</p>
        </section>
      )}
      <div className="fuss">
        <button className="knopf haupt" onClick={zurueck}>
          Zum Abend
        </button>
        <button className="knopf zweit" onClick={onNochmal}>
          Nochmal spielen
        </button>
        <div className="knopfzeile">
          <button
            className="knopf text"
            onClick={() => tu({ art: 'rundeWiederOeffnen', id: runde.id })}
          >
            Wieder öffnen
          </button>
          <button className="knopf text" onClick={() => setFragt(true)}>
            Runde löschen
          </button>
        </div>
      </div>
      {fragt && (
        <Blatt titel="Runde löschen?" onZu={() => setFragt(false)}>
          <p>Die Runde und ihre Punkte sind dann weg.</p>
          <button className="knopf haupt" onClick={onLoeschen}>
            Runde löschen
          </button>
          <form method="dialog">
            <button className="knopf text">Behalten</button>
          </form>
        </Blatt>
      )}
    </Schirm>
  )
}
