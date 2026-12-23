import { useState } from 'react'
import type { Dispatch } from 'react'
import { CHANCEN, istTreffer, oddsDran, oddsPunkte } from '../../logik/odds'
import type { OddsRunde, Spieler } from '../../logik/typen'
import type { Aktion } from '../../logik/zustand'
import { Auswahl } from '../Auswahl'
import { RundenErgebnis } from '../RundenErgebnis'
import { Schirm } from '../Schirm'
import { Weitergabe, useHandyBei } from '../Weitergabe'
import { nameVon, oddsErgebnis } from '../rundenText'
import { vibriere } from '../umgebung'

/** Verdeckt eine Zahl wählen. Die herausgeforderte Person legt vorher die Chance fest. */
function ZahlWaehlen({
  bis: festeChance,
  onFertig,
}: {
  bis: number | null
  onFertig: (bis: number, zahl: number) => void
}) {
  const [bis, setBis] = useState(festeChance)
  const [zahl, setZahl] = useState<number | null>(null)
  return (
    <>
      {festeChance === null ? (
        <Auswahl
          titel="Die Chancen stehen 1 zu …"
          wert={bis}
          optionen={CHANCEN.map((c) => ({ wert: c, titel: String(c) }))}
          onWahl={(b) => {
            setBis(b)
            setZahl(null)
          }}
        />
      ) : (
        <p>Die Chancen stehen 1 zu {festeChance}.</p>
      )}
      {bis !== null && (
        <div role="group" aria-label="Deine geheime Zahl">
          <p className="feldname">Deine geheime Zahl</p>
          <div className="zahlen">
            {Array.from({ length: bis }, (_, i) => i + 1).map((n) => (
              <button key={n} aria-pressed={n === zahl} onClick={() => setZahl(n)}>
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="fuss klebt">
        <button
          className="knopf haupt"
          disabled={bis === null || zahl === null}
          onClick={() => onFertig(bis!, zahl!)}
        >
          Zahl merken
        </button>
      </div>
    </>
  )
}

export function OddsSpiel({
  runde,
  spieler,
  tu,
  zurueck,
  onNochmal,
  onLoeschen,
}: {
  runde: OddsRunde
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  zurueck: () => void
  onNochmal: () => void
  onLoeschen: () => void
}) {
  const [handyBei, setHandyBei] = useHandyBei()
  const { id, mutprobe } = runde
  const fuer = nameVon(runde.fuer, spieler)
  const von = nameVon(runde.von, spieler)
  const frage = `Wie hoch sind die Chancen, dass du ${mutprobe}?`
  const zahlen = (
    <div className="duell">
      <p>
        {von} <strong>{runde.zahlVon}</strong>
      </p>
      <p>
        {fuer} <strong>{runde.zahlFuer}</strong>
      </p>
    </div>
  )

  if (runde.beendet !== null) {
    return (
      <RundenErgebnis
        titel={`${oddsErgebnis(runde, spieler)}!`}
        runde={runde}
        punkte={oddsPunkte(runde)}
        spieler={spieler}
        tu={tu}
        zurueck={zurueck}
        onNochmal={onNochmal}
        onLoeschen={onLoeschen}
      >
        <p>{frage}</p>
        {zahlen}
      </RundenErgebnis>
    )
  }

  const dran = oddsDran(runde)
  if (dran) {
    const name = nameVon(dran, spieler)
    const offen = handyBei === dran
    return (
      <Schirm key={`${dran} ${offen}`} titel={frage} zurueck="Zum Abend" onZurueck={zurueck}>
        {offen ? (
          <ZahlWaehlen
            bis={runde.bis}
            onFertig={(bis, zahl) => {
              setHandyBei(null)
              tu(
                dran === runde.fuer
                  ? { art: 'oddsChance', id, bis, zahl }
                  : { art: 'oddsZahl', id, zahl },
              )
            }}
          />
        ) : (
          <Weitergabe name={name} onBereit={() => setHandyBei(dran)}>
            <button className="knopf text" onClick={onLoeschen}>
              Abbrechen
            </button>
          </Weitergabe>
        )}
      </Schirm>
    )
  }

  const treffer = istTreffer(runde)
  const beende = (ergebnis: OddsRunde['ergebnis']) => {
    vibriere()
    tu({ art: 'oddsErgebnis', id, ergebnis, jetzt: Date.now() })
  }
  return (
    <Schirm
      key="aufgedeckt"
      titel={treffer ? `Treffer! ${fuer} muss ran.` : `Glück gehabt, ${fuer}!`}
      zurueck="Zum Abend"
      onZurueck={zurueck}
    >
      {zahlen}
      <p className={treffer ? 'gross' : undefined}>{frage}</p>
      <div className="fuss">
        {treffer ? (
          <>
            <button className="knopf haupt" onClick={() => beende('gemacht')}>
              Gemacht
            </button>
            <button className="knopf zweit" onClick={() => beende('gekniffen')}>
              Gekniffen, 1 Punkt für {von}
            </button>
          </>
        ) : (
          <>
            <button className="knopf haupt" onClick={() => beende(null)}>
              Fertig
            </button>
            <button className="knopf zweit" onClick={() => tu({ art: 'oddsNochmal', id })}>
              Gleiche Frage nochmal
            </button>
          </>
        )}
      </div>
    </Schirm>
  )
}
