import { useId, useState } from 'react'
import type { Dispatch } from 'react'
import { abstand, ohneTipp, prognosePunkte, pruefeZeit, treffer } from '../../logik/prognose'
import type { PrognoseRunde, Spieler, Tipp } from '../../logik/typen'
import { alsUhrzeit, istUhrzeit, letzterZeitpunkt } from '../../logik/zeit'
import type { Aktion } from '../../logik/zustand'
import { Blatt } from '../Blatt'
import { RundenErgebnis } from '../RundenErgebnis'
import { Schirm } from '../Schirm'
import { Weitergabe, useHandyBei } from '../Weitergabe'
import { dauerText, ergebnisText, nameVon, prognoseErgebnis, tippText } from '../rundenText'
import { useJetzt, vibriere } from '../umgebung'
import { TippAbgeben } from './TippAbgeben'

function Tipps({ runde, spieler }: { runde: PrognoseRunde; spieler: readonly Spieler[] }) {
  const richtig = treffer(runde)
  const { ergebnis } = runde
  // Uhrzeiten der Reihe nach, „passiert nicht“ ans Ende
  const wann = (t: Tipp) => (typeof t === 'number' ? t : Infinity)
  const sortiert = [...runde.tipps].sort((a, b) =>
    wann(a.tipp) === wann(b.tipp) ? 0 : wann(a.tipp) - wann(b.tipp),
  )
  return (
    <ul className="tipps">
      {sortiert.map(({ spielerId, tipp }) => (
        <li key={spielerId} className={richtig.includes(spielerId) ? 'richtig' : undefined}>
          <span className="rang-name">{nameVon(spielerId, spieler)}</span>
          <span>
            <strong>{tippText(tipp, runde.typ)}</strong>
            {typeof tipp === 'number' && typeof ergebnis === 'number' && (
              <small>
                {abstand(tipp, ergebnis) === 0
                  ? 'auf die Minute'
                  : `${dauerText(abstand(tipp, ergebnis))} daneben`}
              </small>
            )}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Fragt nach, wann es passiert ist. Vorgeschlagen wird die aktuelle Uhrzeit. */
function WannBlatt({
  runde,
  onZu,
  onZeit,
}: {
  runde: PrognoseRunde
  onZu: () => void
  onZeit: (zeit: number) => void
}) {
  const id = useId()
  const [uhrzeit, setUhrzeit] = useState(() =>
    alsUhrzeit(Math.min(Date.now(), runde.ende ?? Infinity)),
  )
  const zeit = istUhrzeit(uhrzeit) ? letzterZeitpunkt(uhrzeit, Date.now()) : null
  const fehler = zeit === null ? null : pruefeZeit(runde, zeit)
  return (
    <Blatt titel="Wann war das?" onZu={onZu}>
      <div className="zeitfeld">
        <label htmlFor={id}>Uhrzeit</label>
        <input id={id} type="time" value={uhrzeit} onChange={(e) => setUhrzeit(e.target.value)} />
        <p className="meldung" role="status">
          {fehler === 'zuFrueh' && `Die Prognose läuft erst seit ${alsUhrzeit(runde.begonnen)}.`}
          {fehler === 'zuSpaet' &&
            `Es zählt nur bis ${alsUhrzeit(runde.ende!)}. Danach gilt es als nicht passiert.`}
        </p>
      </div>
      <button
        className="knopf haupt"
        disabled={zeit === null || fehler !== null}
        onClick={() => onZeit(zeit!)}
      >
        Auflösen
      </button>
      <form method="dialog">
        <button className="knopf text">Doch noch nicht</button>
      </form>
    </Blatt>
  )
}

export function PrognoseSpiel({
  runde,
  spieler,
  tu,
  zurueck,
  onNochmal,
  onLoeschen,
}: {
  runde: PrognoseRunde
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  zurueck: () => void
  onNochmal: () => void
  onLoeschen: () => void
}) {
  const jetzt = useJetzt()
  const [handyBei, setHandyBei] = useHandyBei()
  const [fragtWann, setFragtWann] = useState(false)
  const { id, frage, typ, ende } = runde

  if (runde.beendet !== null) {
    return (
      <RundenErgebnis
        titel={`${prognoseErgebnis(runde, spieler)}!`}
        runde={runde}
        punkte={prognosePunkte(runde)}
        spieler={spieler}
        tu={tu}
        zurueck={zurueck}
        onNochmal={onNochmal}
        onLoeschen={onLoeschen}
      >
        <div>
          <p>{frage}</p>
          <p className="gross">{ergebnisText(runde)}</p>
        </div>
        <Tipps runde={runde} spieler={spieler} />
      </RundenErgebnis>
    )
  }

  const [dran] = ohneTipp(runde)
  if (dran) {
    const name = nameVon(dran, spieler)
    return (
      <Schirm key={dran + handyBei} titel={frage} zurueck="Zum Abend" onZurueck={zurueck}>
        {handyBei === dran ? (
          <TippAbgeben
            runde={runde}
            name={name}
            onTipp={(tipp) => tu({ art: 'prognoseGetippt', id, spielerId: dran, tipp })}
          />
        ) : (
          <Weitergabe name={name} onBereit={() => setHandyBei(dran)}>
            <div className="knopfzeile">
              {runde.teilnehmer.length > 1 && (
                <button
                  className="knopf text"
                  onClick={() => tu({ art: 'prognoseOhne', id, spielerId: dran })}
                >
                  {name} tippt nicht mit
                </button>
              )}
              <button className="knopf text" onClick={onLoeschen}>
                Abbrechen
              </button>
            </div>
          </Weitergabe>
        )}
      </Schirm>
    )
  }

  const loeseAuf = (ergebnis: Tipp) => {
    vibriere()
    setFragtWann(false)
    tu({ art: 'prognoseAufgeloest', id, ergebnis, jetzt: Date.now() })
  }
  const vorbei = ende !== null && jetzt > ende

  return (
    <Schirm key="tipps" titel={frage} zurueck="Zum Abend" onZurueck={zurueck}>
      {ende !== null && (
        <p className={vorbei ? undefined : 'leise'}>
          {vorbei ? 'Die Zeit ist um. Ist es passiert?' : `Zählt bis ${alsUhrzeit(ende)}`}
        </p>
      )}
      <Tipps runde={runde} spieler={spieler} />
      {runde.einsatz && <p>Einsatz: {runde.einsatz}</p>}
      <div className="fuss">
        <button
          className="knopf haupt"
          onClick={() => (typ === 'uhrzeit' ? setFragtWann(true) : loeseAuf('ja'))}
        >
          {vorbei ? 'Ja, passiert' : 'Jetzt passiert'}
        </button>
        <button className="knopf zweit" onClick={() => loeseAuf('nie')}>
          Nicht passiert
        </button>
      </div>
      {fragtWann && (
        <WannBlatt runde={runde} onZu={() => setFragtWann(false)} onZeit={loeseAuf} />
      )}
    </Schirm>
  )
}
