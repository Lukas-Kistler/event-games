import { useState } from 'react'
import type { Dispatch } from 'react'
import { STUFEN } from '../../inhalte/texte'
import type { Spieler, WoerterRunde } from '../../logik/typen'
import { kannTauschen, station, woerterEnde, woerterPunkte } from '../../logik/woerter'
import type { Station } from '../../logik/woerter'
import type { Aktion } from '../../logik/zustand'
import { Blatt } from '../Blatt'
import { RundenErgebnis } from '../RundenErgebnis'
import { Schirm } from '../Schirm'
import { Weitergabe, useHandyBei } from '../Weitergabe'
import { nameVon, restText, woerterErgebnis } from '../rundenText'
import { useJetzt, vibriere } from '../umgebung'
import { Halten } from './Halten'

/** Eine Person sieht ihr Wort an, tauscht es vielleicht und gibt das Handy weiter. */
function WortAnsehen({
  hier,
  runde,
  spieler,
  tu,
  onWeiter,
}: {
  hier: Station
  runde: WoerterRunde
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  onWeiter: () => void
}) {
  const { eigenes, alsZeuge } = hier
  const [gesehen, setGesehen] = useState<readonly string[]>([])
  const merke = (text: string) => setGesehen((g) => [...g, text])
  const fertig = [eigenes, alsZeuge].every((a) => !a || gesehen.includes(a.wort.text))

  return (
    <>
      {alsZeuge && (
        <Halten
          titel={`Du bist Zeuge für ${nameVon(alsZeuge.spielerId, spieler)}`}
          wort={alsZeuge.wort}
          onGesehen={() => merke(alsZeuge.wort.text)}
        />
      )}
      {eigenes && (
        <div>
          <Halten
            key={eigenes.wort.text}
            titel="Dein Wort"
            wort={eigenes.wort}
            onGesehen={() => merke(eigenes.wort.text)}
          />
          <div className="abschnittkopf">
            <p className="leise">
              {eigenes.zeugeId && `${nameVon(eigenes.zeugeId, spieler)} ist dein Zeuge.`}
            </p>
            {kannTauschen(runde, eigenes) ? (
              <button
                className="knopf text"
                disabled={!gesehen.includes(eigenes.wort.text)}
                onClick={() => tu({ art: 'wortGetauscht', id: runde.id })}
              >
                Einmal tauschen
              </button>
            ) : (
              eigenes.getauscht && <p className="leise">Getauscht</p>
            )}
          </div>
        </div>
      )}
      <div className="fuss">
        <button className="knopf haupt" disabled={!fertig} onClick={onWeiter}>
          Gemerkt
        </button>
      </div>
    </>
  )
}

/** Zum Nachschauen, während die Runde läuft */
function Nachschauen({
  runde,
  spieler,
  onZu,
}: {
  runde: WoerterRunde
  spieler: readonly Spieler[]
  onZu: () => void
}) {
  const [handyBei, setHandyBei] = useHandyBei()
  const meine = runde.aufgaben.filter((a) => a.spielerId === handyBei || a.zeugeId === handyBei)
  return (
    <Blatt titel={handyBei ? nameVon(handyBei, spieler) : 'Wer bist du?'} onZu={onZu}>
      {handyBei === null ? (
        <div className="namen">
          {runde.aufgaben.map((a) => (
            <button key={a.spielerId} onClick={() => setHandyBei(a.spielerId)}>
              {nameVon(a.spielerId, spieler)}
            </button>
          ))}
        </div>
      ) : (
        meine.map((a) => (
          <Halten
            key={a.spielerId}
            titel={
              a.spielerId === handyBei
                ? 'Dein Wort'
                : `Du bist Zeuge für ${nameVon(a.spielerId, spieler)}`
            }
            wort={a.wort}
          />
        ))
      )}
      <form method="dialog">
        <button className="knopf text">Schließen</button>
      </form>
    </Blatt>
  )
}

export function WoerterSpiel({
  runde,
  spieler,
  tu,
  zurueck,
  onNochmal,
  onLoeschen,
}: {
  runde: WoerterRunde
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  zurueck: () => void
  onNochmal: () => void
  onLoeschen: () => void
}) {
  const jetzt = useJetzt()
  const [handyBei, setHandyBei] = useHandyBei()
  const [schautNach, setSchautNach] = useState(false)
  const { id, aufgaben } = runde

  if (runde.beendet !== null) {
    return (
      <RundenErgebnis
        titel={`${woerterErgebnis(runde, spieler)}!`}
        runde={runde}
        punkte={woerterPunkte(runde)}
        spieler={spieler}
        tu={tu}
        zurueck={zurueck}
        onNochmal={onNochmal}
        onLoeschen={onLoeschen}
      >
        <ul className="tipps">
          {aufgaben.map((a) => (
            <li key={a.spielerId} className={a.ergebnis === 'geschafft' ? 'richtig' : undefined}>
              <span className="rang-name">
                {nameVon(a.spielerId, spieler)}
                <small>
                  {a.ergebnis === 'geschafft'
                    ? 'Geschafft'
                    : a.ergebnis === 'aufgeflogen'
                      ? 'Aufgeflogen'
                      : 'Nicht geschafft'}
                </small>
              </span>
              <span>
                <strong>{a.wort.text}</strong>
                <small>{STUFEN[a.wort.stufe]}</small>
              </span>
            </li>
          ))}
        </ul>
      </RundenErgebnis>
    )
  }

  const hier = station(runde)
  if (hier) {
    const name = nameVon(hier.spielerId, spieler)
    const offen = handyBei === hier.spielerId
    return (
      <Schirm
        key={`${runde.station} ${offen}`}
        titel={offen ? `Psst, ${name}!` : 'Wörter einbauen'}
        zurueck="Zum Abend"
        onZurueck={zurueck}
      >
        {offen ? (
          <WortAnsehen
            hier={hier}
            runde={runde}
            spieler={spieler}
            tu={tu}
            onWeiter={() => {
              setHandyBei(null)
              tu({ art: 'wortWeitergegeben', id })
            }}
          />
        ) : (
          <Weitergabe name={name} onBereit={() => setHandyBei(hier.spielerId)}>
            {!hier.eigenes && <p>Kurz noch mal, du bist Zeuge.</p>}
            <button className="knopf text" onClick={onLoeschen}>
              Abbrechen
            </button>
          </Weitergabe>
        )}
      </Schirm>
    )
  }

  if (runde.gestartet === null) {
    return (
      <Schirm key="bereit" titel="Alle haben ihr Wort" zurueck="Zum Abend" onZurueck={zurueck}>
        <p>
          {runde.limit > 0
            ? `Ab jetzt habt ihr ${runde.limit} Minuten. Wer es geschafft hat, meldet sich hier.`
            : 'Lasst euch Zeit. Wer es geschafft hat, meldet sich hier.'}
        </p>
        <div className="fuss">
          <button
            className="knopf haupt"
            onClick={() => tu({ art: 'woerterLos', id, jetzt: Date.now() })}
          >
            Los geht’s
          </button>
        </div>
      </Schirm>
    )
  }

  const ende = woerterEnde(runde)
  const vorbei = ende !== null && jetzt >= ende
  const alleDurch = aufgaben.every((a) => a.ergebnis !== null)

  return (
    <Schirm
      key="laeuft"
      titel={alleDurch ? 'Alle sind durch' : restText(runde, jetzt)}
      zurueck="Zum Abend"
      onZurueck={zurueck}
    >
      {vorbei && !alleDurch && <p>Wer nichts angetippt hat, hat es nicht geschafft.</p>}
      <ul className="aufgaben">
        {aufgaben.map((a) => {
          const name = nameVon(a.spielerId, spieler)
          return (
            <li key={a.spielerId}>
              <p className="rang-name">
                {name}
                {a.zeugeId && <small>Zeuge: {nameVon(a.zeugeId, spieler)}</small>}
              </p>
              <div className="auswahl" role="group" aria-label={name}>
                {(['geschafft', 'aufgeflogen'] as const).map((ergebnis) => (
                  <button
                    key={ergebnis}
                    aria-pressed={a.ergebnis === ergebnis}
                    onClick={() => {
                      vibriere()
                      tu({
                        art: 'wortErgebnis',
                        id,
                        spielerId: a.spielerId,
                        ergebnis: a.ergebnis === ergebnis ? null : ergebnis,
                      })
                    }}
                  >
                    {ergebnis === 'geschafft' ? 'Geschafft' : 'Aufgeflogen'}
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
        <button className="knopf text" onClick={() => setSchautNach(true)}>
          Wort nochmal ansehen
        </button>
      </div>
      {schautNach && (
        <Nachschauen runde={runde} spieler={spieler} onZu={() => setSchautNach(false)} />
      )}
    </Schirm>
  )
}
