import type { Dispatch } from 'react'
import { aufgabenEnde, aufgabenPunkte } from '../../logik/aufgaben'
import type { AufgabenRunde, Spieler } from '../../logik/typen'
import type { Aktion } from '../../logik/zustand'
import { RundenErgebnis } from '../RundenErgebnis'
import { Schirm } from '../Schirm'
import { aufgabenErgebnis, nameVon, punkteText, restText } from '../rundenText'
import { useJetzt, vibriere } from '../umgebung'

export function AufgabenSpiel({
  runde,
  spieler,
  tu,
  zurueck,
  onNochmal,
  onLoeschen,
}: {
  runde: AufgabenRunde
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  zurueck: () => void
  onNochmal: () => void
  onLoeschen: () => void
}) {
  const jetzt = useJetzt()
  const { id, zettel } = runde

  if (runde.beendet !== null) {
    return (
      <RundenErgebnis
        titel={`${aufgabenErgebnis(runde, spieler)}!`}
        runde={runde}
        punkte={aufgabenPunkte(runde)}
        spieler={spieler}
        tu={tu}
        zurueck={zurueck}
        onNochmal={onNochmal}
        onLoeschen={onLoeschen}
      >
        <ul className="aufgaben">
          {zettel.map((z) => (
            <li key={z.spielerId}>
              <p className="rang-name">
                {nameVon(z.spielerId, spieler)}
                <small>
                  {z.ergebnis === 'geschafft'
                    ? 'Geschafft'
                    : z.ergebnis === 'gekniffen'
                      ? 'Gekniffen'
                      : 'Nicht geschafft'}
                </small>
              </p>
              <p>{z.aufgabe.text}</p>
            </li>
          ))}
        </ul>
      </RundenErgebnis>
    )
  }

  const ende = aufgabenEnde(runde)
  const vorbei = ende !== null && jetzt >= ende
  const alleDurch = zettel.every((z) => z.ergebnis !== null)

  return (
    <Schirm
      titel={alleDurch ? 'Alle sind durch' : restText(ende, jetzt)}
      zurueck="Zum Abend"
      onZurueck={zurueck}
    >
      {vorbei && !alleDurch && <p>Wer nichts angetippt hat, hat es nicht geschafft.</p>}
      <ul className="aufgaben">
        {zettel.map((z) => {
          const name = nameVon(z.spielerId, spieler)
          return (
            <li key={z.spielerId} role="group" aria-label={name}>
              <div className="abschnittkopf">
                <p className="leise">
                  {name}, {punkteText(z.aufgabe.punkte)}
                </p>
                {!z.getauscht && z.ergebnis === null && runde.vorrat.length > 0 && (
                  <button
                    className="knopf text"
                    onClick={() => tu({ art: 'aufgabeGetauscht', id, spielerId: z.spielerId })}
                  >
                    Einmal tauschen
                  </button>
                )}
              </div>
              <p className="frage">{z.aufgabe.text}</p>
              <div className="auswahl">
                {(['geschafft', 'gekniffen'] as const).map((ergebnis) => (
                  <button
                    key={ergebnis}
                    aria-pressed={z.ergebnis === ergebnis}
                    onClick={() => {
                      vibriere()
                      tu({
                        art: 'aufgabeErgebnis',
                        id,
                        spielerId: z.spielerId,
                        ergebnis: z.ergebnis === ergebnis ? null : ergebnis,
                      })
                    }}
                  >
                    {ergebnis === 'geschafft' ? 'Geschafft' : 'Gekniffen'}
                  </button>
                ))}
              </div>
            </li>
          )
        })}
      </ul>
      {runde.einsatz && <p>Einsatz: {runde.einsatz}</p>}
      <div className="fuss">
        <button
          className={vorbei || alleDurch ? 'knopf haupt' : 'knopf zweit'}
          onClick={() => tu({ art: 'rundeBeenden', id, jetzt: Date.now() })}
        >
          Runde beenden
        </button>
      </div>
    </Schirm>
  )
}
