import { useEffect, useState } from 'react'
import type { Dispatch } from 'react'
import { DERBHEITEN, EVENTS, SPIELE, eventZusatz } from '../inhalte/texte'
import { rangliste } from '../logik/rangliste'
import type { Abend } from '../logik/typen'
import type { Aktion } from '../logik/zustand'
import { Blatt } from './Blatt'
import { Deckel } from './Deckel'
import { DerbheitWahl } from './DerbheitWahl'
import { Rangliste } from './Rangliste'
import { SpielerBlatt } from './SpielerBlatt'

export function Startseite({
  abend,
  tu,
  neueId,
}: {
  abend: Abend
  tu: Dispatch<Aktion>
  neueId: () => string
}) {
  const [blatt, setBlatt] = useState<'derbheit' | 'spieler' | 'ende' | null>(null)
  const zu = () => setBlatt(null)
  const zusatz = eventZusatz(abend.event)
  const derbheit = DERBHEITEN.find((d) => d.wert === abend.derbheit)!.titel

  useEffect(() => {
    scrollTo(0, 0)
  }, [])

  return (
    <main className="schirm abend">
      <header className="abendkopf">
        <Deckel typ={abend.event.typ} beschriftet={false} />
        <div>
          <h1>{EVENTS[abend.event.typ]}</h1>
          {zusatz && <p className="leise">{zusatz}</p>}
          <button className="knopf text" onClick={() => setBlatt('derbheit')}>
            {derbheit} <span className="leise">ändern</span>
          </button>
        </div>
      </header>

      <section>
        <div className="abschnittkopf">
          <h2>Rangliste</h2>
          <button className="knopf text" onClick={() => setBlatt('spieler')}>
            Spieler ändern
          </button>
        </div>
        <Rangliste raenge={rangliste(abend)} />
      </section>

      <section>
        <h2>Spiele</h2>
        <ul className="spiele">
          {SPIELE.map(({ id, titel, text }) => (
            <li key={id}>
              <span>
                <strong>{titel}</strong>
                <small>{text}</small>
              </span>
              <em>kommt bald</em>
            </li>
          ))}
        </ul>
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
        <SpielerBlatt spieler={abend.spieler} tu={tu} neueId={neueId} onZu={zu} />
      )}
      {blatt === 'ende' && (
        <Blatt titel="Abend beenden?" onZu={zu}>
          <p>Danach seht ihr die Endwertung. Weiterspielen geht dann immer noch.</p>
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
