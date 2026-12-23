import type { Dispatch } from 'react'
import { ALTERSSPANNEN, EVENTS, FIRMA_ARTEN } from '../inhalte/texte'
import { MAX_SPIELER, MIN_SPIELER } from '../logik/spieler'
import type { Entwurf, EventTyp } from '../logik/typen'
import { kannStarten } from '../logik/zustand'
import type { Aktion } from '../logik/zustand'
import { EventBild } from '../stil/EventBild'
import { DerbheitWahl } from './DerbheitWahl'
import { InstallHinweis } from './InstallHinweis'
import { NamenFeld } from './NamenFeld'
import { Schirm } from './Schirm'

const EVENT_TYPEN = Object.keys(EVENTS) as EventTyp[]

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
        <div className="eventwahl">
          {EVENT_TYPEN.map((t) => (
            <button
              key={t}
              aria-label={EVENTS[t]}
              aria-pressed={typ === t}
              onClick={() => vor({ art: 'eventGetippt', typ: t })}
            >
              <EventBild typ={t} />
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
