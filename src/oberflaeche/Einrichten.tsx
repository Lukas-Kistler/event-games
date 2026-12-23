import { useEffect, useRef } from 'react'
import type { Dispatch, ReactNode } from 'react'
import { ALTERSSPANNEN, EVENTS, FIRMA_ARTEN } from '../inhalte/texte'
import { MAX_SPIELER, MIN_SPIELER } from '../logik/spieler'
import type { Entwurf, EventTyp } from '../logik/typen'
import { kannStarten } from '../logik/zustand'
import type { Aktion } from '../logik/zustand'
import { Deckel } from './Deckel'
import { DerbheitWahl } from './DerbheitWahl'
import { InstallHinweis } from './InstallHinweis'
import { NamenFeld } from './NamenFeld'

const EVENT_TYPEN = Object.keys(EVENTS) as EventTyp[]

function Schirm({
  titel,
  onZurueck,
  children,
}: {
  titel: string
  onZurueck?: () => void
  children: ReactNode
}) {
  const h1 = useRef<HTMLHeadingElement>(null)
  // Beim Wechsel des Schritts liest ein Screenreader die neue Frage vor.
  useEffect(() => {
    scrollTo(0, 0)
    h1.current?.focus()
  }, [])

  return (
    <main className="schirm">
      <header className="kopf">
        {onZurueck && (
          <button className="knopf text zurueck" onClick={onZurueck}>
            Zurück
          </button>
        )}
        <h1 ref={h1} tabIndex={-1}>
          {titel}
        </h1>
      </header>
      {children}
    </main>
  )
}

export function Einrichten({
  entwurf,
  tu,
  vor,
  zurueck,
  onStart,
}: {
  entwurf: Entwurf
  tu: Dispatch<Aktion>
  /** Wie `tu`, merkt sich den Schritt aber für die Zurück-Geste. */
  vor: Dispatch<Aktion>
  zurueck: () => void
  onStart: () => void
}) {
  const { schritt, typ, event, derbheit, namen } = entwurf

  if (schritt === 'event') {
    return (
      <Schirm key="event" titel="Was geht heute?">
        <div className="deckelwahl">
          {EVENT_TYPEN.map((t) => (
            <button
              key={t}
              aria-label={EVENTS[t]}
              aria-pressed={typ === t}
              onClick={() => vor({ art: 'eventGetippt', typ: t })}
            >
              <Deckel typ={t} />
            </button>
          ))}
        </div>
        <InstallHinweis />
      </Schirm>
    )
  }

  if (schritt === 'zusatz' && typ === 'geburtstag') {
    return (
      <Schirm key="alter" titel="Der wievielte Geburtstag?" onZurueck={zurueck}>
        <div className="zeilen">
          {ALTERSSPANNEN.map(({ wert, titel }) => (
            <button
              key={wert}
              className="zeile"
              aria-pressed={event?.typ === 'geburtstag' && event.alter === wert}
              onClick={() =>
                vor({ art: 'zusatzGewaehlt', event: { typ: 'geburtstag', alter: wert } })
              }
            >
              <strong>{titel}</strong>
            </button>
          ))}
        </div>
      </Schirm>
    )
  }

  if (schritt === 'zusatz') {
    return (
      <Schirm key="firma" titel="Feier oder Arbeitstag?" onZurueck={zurueck}>
        <div className="zeilen">
          {FIRMA_ARTEN.map(({ wert, titel, text }) => (
            <button
              key={wert}
              className="zeile"
              aria-pressed={event?.typ === 'firma' && event.art === wert}
              onClick={() => vor({ art: 'zusatzGewaehlt', event: { typ: 'firma', art: wert } })}
            >
              <span>
                <strong>{titel}</strong>
                <small>{text}</small>
              </span>
            </button>
          ))}
        </div>
      </Schirm>
    )
  }

  if (schritt === 'derbheit') {
    return (
      <Schirm key="derbheit" titel="Wie derb darf’s werden?" onZurueck={zurueck}>
        <DerbheitWahl
          aktuell={derbheit}
          onWahl={(d) => vor({ art: 'derbheitGewaehlt', derbheit: d })}
        />
      </Schirm>
    )
  }

  return (
    <Schirm key="spieler" titel="Wer spielt mit?" onZurueck={zurueck}>
      <NamenFeld
        vergeben={namen}
        voll={namen.length >= MAX_SPIELER}
        onDazu={(name) => tu({ art: 'nameDazu', name })}
      />
      <ul className="namen">
        {namen.map((name) => (
          <li key={name}>
            <button
              aria-label={`${name} entfernen`}
              onClick={() => tu({ art: 'nameWeg', name })}
            >
              {name}
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 2l8 8M10 2l-8 8" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      <div className="fuss">
        {namen.length < MIN_SPIELER && (
          <p className="leise">Ab {MIN_SPIELER} Leuten geht’s los.</p>
        )}
        <button className="knopf haupt" disabled={!kannStarten(entwurf)} onClick={onStart}>
          Abend starten
        </button>
      </div>
    </Schirm>
  )
}
