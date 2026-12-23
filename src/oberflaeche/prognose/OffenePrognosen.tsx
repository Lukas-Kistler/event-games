import { useId, useState } from 'react'
import type { Dispatch } from 'react'
import { naechsterTipper, ohneTipp, pruefeZeit } from '../../logik/prognose'
import type { PrognoseRunde, Spieler, Tipp } from '../../logik/typen'
import { alsUhrzeit, istUhrzeit, letzterZeitpunkt } from '../../logik/zeit'
import type { Aktion } from '../../logik/zustand'
import { Blatt } from '../Blatt'
import { Schirm } from '../Schirm'
import { Kreuz } from '../Symbole'
import { Weitergabe, useHandyBei } from '../Weitergabe'
import { ergebnisText, nameVon, prognoseErgebnis } from '../rundenText'
import { useJetzt, vibriere } from '../umgebung'
import { Tipps } from './Tipps'
import { TippsAbgeben } from './TippsAbgeben'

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
      <p>{runde.frage}</p>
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

function Prognose({
  runde,
  spieler,
  jetzt,
  tu,
  onWann,
  onLoeschen,
}: {
  runde: PrognoseRunde
  spieler: readonly Spieler[]
  jetzt: number
  tu: Dispatch<Aktion>
  onWann: () => void
  onLoeschen: () => void
}) {
  const { id, typ, frage, ende } = runde
  const titelId = useId()
  const loeseAuf = (ergebnis: Tipp) => {
    vibriere()
    tu({ art: 'prognoseAufgeloest', id, ergebnis, jetzt: Date.now() })
  }

  return (
    <article className="prognose" aria-labelledby={titelId}>
      <div className="abschnittkopf">
        <h2 id={titelId}>{frage}</h2>
        {runde.beendet === null && (
          <button className="knopf bild" aria-label={`„${frage}“ löschen`} onClick={onLoeschen}>
            <Kreuz />
          </button>
        )}
      </div>
      {runde.beendet !== null ? (
        <p>
          <strong>{prognoseErgebnis(runde, spieler)}!</strong> {ergebnisText(runde)}.
        </p>
      ) : (
        ende !== null && (
          <p className="leise">
            {jetzt > ende ? 'Die Zeit ist um. Ist es passiert?' : `Zählt bis ${alsUhrzeit(ende)}`}
          </p>
        )
      )}
      <Tipps runde={runde} spieler={spieler} />
      {runde.beendet !== null ? (
        <>
          {runde.einsatz && <p>Einsatz: {runde.einsatz}</p>}
          <button
            className="knopf text"
            onClick={() => tu({ art: 'rundeWiederOeffnen', id })}
          >
            Rückgängig
          </button>
        </>
      ) : (
        <div className="auswahl">
          <button onClick={() => (typ === 'uhrzeit' ? onWann() : loeseAuf('ja'))}>
            Ist passiert
          </button>
          <button onClick={() => loeseAuf('nie')}>Passiert nicht</button>
        </div>
      )}
    </article>
  )
}

/**
 * Alle offenen Prognosen auf einem Bildschirm. Fehlen noch Tipps, geht zuerst das
 * Handy herum, danach lässt sich jede einzeln auflösen.
 */
export function OffenePrognosen({
  runden,
  spieler,
  tu,
  zurueck,
  onNeue,
}: {
  runden: readonly PrognoseRunde[]
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  zurueck: () => void
  onNeue: () => void
}) {
  const jetzt = useJetzt()
  const [handyBei, setHandyBei] = useHandyBei()
  // Was hier gerade aufgelöst wurde, bleibt mit Ergebnis stehen, bis man weitergeht.
  const [gezeigt] = useState(() => new Set(offene(runden).map((r) => r.id)))
  const [wann, setWann] = useState<string | null>(null)
  const [loescht, setLoescht] = useState<readonly string[] | null>(null)

  const dran = naechsterTipper(offene(runden))
  const loeschBlatt = loescht && (
    <Blatt
      titel={loescht.length === 1 ? 'Frage löschen?' : `${loescht.length} Fragen löschen?`}
      onZu={() => setLoescht(null)}
    >
      <p>Die Tipps dazu sind dann weg.</p>
      <button
        className="knopf haupt"
        onClick={() => {
          for (const id of loescht) tu({ art: 'prognoseWeg', id })
          setLoescht(null)
        }}
      >
        Löschen
      </button>
      <form method="dialog">
        <button className="knopf text">Behalten</button>
      </form>
    </Blatt>
  )

  if (dran) {
    const { spielerId } = dran
    const name = nameVon(spielerId, spieler)
    const offen = handyBei === spielerId
    return (
      <Schirm
        key={`${spielerId} ${offen}`}
        titel={offen ? `${name}, was tippst du?` : 'Live-Prognosen'}
        zurueck="Zum Abend"
        onZurueck={zurueck}
      >
        {offen ? (
          <TippsAbgeben
            runden={dran.runden}
            onFertig={(tipps) => {
              setHandyBei(null)
              for (const t of tipps) tu({ art: 'prognoseGetippt', spielerId, ...t })
            }}
          />
        ) : (
          <Weitergabe name={name} onBereit={() => setHandyBei(spielerId)}>
            <div className="knopfzeile">
              {dran.runden.every((r) => r.teilnehmer.length > 1) && (
                <button
                  className="knopf text"
                  onClick={() => {
                    for (const { id } of dran.runden) tu({ art: 'prognoseOhne', id, spielerId })
                  }}
                >
                  {name} setzt aus
                </button>
              )}
              <button
                className="knopf text"
                onClick={() =>
                  setLoescht(offene(runden).filter((r) => ohneTipp(r).length > 0).map((r) => r.id))
                }
              >
                Abbrechen
              </button>
            </div>
          </Weitergabe>
        )}
        {loeschBlatt}
      </Schirm>
    )
  }

  const liste = runden.filter((r) => r.beendet === null || gezeigt.has(r.id))
  const wannRunde = liste.find((r) => r.id === wann)
  return (
    <Schirm key="liste" titel="Eure Prognosen" zurueck="Zum Abend" onZurueck={zurueck}>
      {liste.length === 0 && <p>Gerade ist nichts offen.</p>}
      {liste.map((r) => (
        <Prognose
          key={r.id}
          runde={r}
          spieler={spieler}
          jetzt={jetzt}
          tu={tu}
          onWann={() => setWann(r.id)}
          onLoeschen={() => setLoescht([r.id])}
        />
      ))}
      <div className="fuss">
        <button className="knopf zweit" onClick={onNeue}>
          Neue Fragen
        </button>
      </div>
      {wannRunde && (
        <WannBlatt
          runde={wannRunde}
          onZu={() => setWann(null)}
          onZeit={(zeit) => {
            vibriere()
            setWann(null)
            tu({
              art: 'prognoseAufgeloest',
              id: wannRunde.id,
              ergebnis: zeit,
              jetzt: Date.now(),
            })
          }}
        />
      )}
      {loeschBlatt}
    </Schirm>
  )
}

function offene(runden: readonly PrognoseRunde[]): PrognoseRunde[] {
  return runden.filter((r) => r.beendet === null)
}
