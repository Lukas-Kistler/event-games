import { useEffect, useState } from 'react'
import type { Dispatch } from 'react'
import { DERBHEITEN, EVENTS, SPIELE, eventZusatz } from '../inhalte/texte'
import { rangliste } from '../logik/rangliste'
import { laufende, punkteDesAbends } from '../logik/runden'
import type { Abend, SpielArt } from '../logik/typen'
import type { Aktion } from '../logik/zustand'
import { Blatt } from './Blatt'
import { EventBild } from '../stil/EventBild'
import { DerbheitWahl } from './DerbheitWahl'
import { Rangliste } from './Rangliste'
import { SpielerBlatt } from './SpielerBlatt'
import { standText } from './rundenText'
import { useJetzt } from './umgebung'

export function Startseite({
  abend,
  tu,
  vor,
  onSpiel,
}: {
  abend: Abend
  tu: Dispatch<Aktion>
  /** Wie `tu`, merkt sich den Schritt aber für die Zurück-Geste. */
  vor: Dispatch<Aktion>
  onSpiel: (spiel: SpielArt) => void
}) {
  const [blatt, setBlatt] = useState<'derbheit' | 'spieler' | 'ende' | null>(null)
  const zu = () => setBlatt(null)
  const jetzt = useJetzt()
  const offen = laufende(abend)
  const zusatz = eventZusatz(abend.event)
  const derbheit = DERBHEITEN.find((d) => d.wert === abend.derbheit)!.titel

  useEffect(() => {
    scrollTo(0, 0)
  }, [])

  return (
    <main className="schirm abend">
      <header className="abendkopf">
        <EventBild typ={abend.event.typ} beschriftet={false} />
        <div>
          <h1>{EVENTS[abend.event.typ]}</h1>
          {zusatz && <p className="leise">{zusatz}</p>}
          <button className="knopf text" onClick={() => setBlatt('derbheit')}>
            {derbheit} <span className="leise">ändern</span>
          </button>
        </div>
      </header>

      {offen.length > 0 && (
        <section>
          <h2>Läuft gerade</h2>
          <div className="zeilen">
            {offen.map((r) => (
              <button
                key={r.id}
                className="zeile"
                onClick={() => vor({ art: 'gehe', ansicht: { art: 'runde', id: r.id } })}
              >
                <span>
                  <strong>{SPIELE.find((s) => s.art === r.art)!.titel}</strong>
                  <small>{standText(r, abend.spieler, jetzt)}</small>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="abschnittkopf">
          <h2>Rangliste</h2>
          <button className="knopf text" onClick={() => setBlatt('spieler')}>
            Spieler ändern
          </button>
        </div>
        <Rangliste raenge={rangliste(abend.spieler, punkteDesAbends(abend))} />
      </section>

      <section>
        <h2>{offen.length > 0 ? 'Noch ein Spiel' : 'Neues Spiel'}</h2>
        <div className="zeilen">
          {SPIELE.map(({ art, titel, text }) => (
            <button key={titel} className="zeile" disabled={!art} onClick={() => onSpiel(art!)}>
              <span>
                <strong>{titel}</strong>
                <small>{text}</small>
              </span>
              {!art && <em>kommt bald</em>}
            </button>
          ))}
        </div>
      </section>

      <div className="fuss">
        <button className="knopf zweit" onClick={() => setBlatt('ende')}>
          Abend beenden
        </button>
      </div>

      {blatt === 'derbheit' && (
        <Blatt titel="Wie derb darf’s werden?" onZu={zu}>
          <DerbheitWahl
            aktuell={abend.derbheit}
            onWahl={(d) => {
              tu({ art: 'derbheitGeaendert', derbheit: d })
              zu()
            }}
          />
        </Blatt>
      )}
      {blatt === 'spieler' && (
        <SpielerBlatt spieler={abend.spieler} tu={tu} onZu={zu} />
      )}
      {blatt === 'ende' && (
        <Blatt titel="Abend beenden?" onZu={zu}>
          <p>
            {offen.length > 0 && 'Was noch läuft, bringt keine Punkte mehr. '}
            Danach seht ihr die Endwertung. Weiterspielen geht dann immer noch.
          </p>
          <button
            className="knopf haupt"
            onClick={() => tu({ art: 'abendBeenden', jetzt: Date.now() })}
          >
            Abend beenden
          </button>
          <form method="dialog">
            <button className="knopf text">Weiterspielen</button>
          </form>
        </Blatt>
      )}
    </main>
  )
}
