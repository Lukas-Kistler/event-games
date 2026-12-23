import { useId, useState } from 'react'
import { pruefeZeit } from '../../logik/prognose'
import type { PrognoseRunde, Tipp } from '../../logik/typen'
import { alsUhrzeit, istUhrzeit, naechsterZeitpunkt } from '../../logik/zeit'
import { Auswahl } from '../Auswahl'
import { dauerText } from '../rundenText'
import { useJetzt } from '../umgebung'

/** Der verdeckte Tipp einer Person */
export function TippAbgeben({
  runde,
  name,
  onTipp,
}: {
  runde: PrognoseRunde
  name: string
  onTipp: (tipp: Tipp) => void
}) {
  const id = useId()
  const jetzt = useJetzt()
  const [wahl, setWahl] = useState<'ja' | 'nie' | null>(null)
  const [uhrzeit, setUhrzeit] = useState('')

  const zeit = istUhrzeit(uhrzeit) ? naechsterZeitpunkt(uhrzeit, jetzt) : null
  const zuSpaet = zeit !== null && pruefeZeit(runde, zeit) !== null
  const tipp: Tipp | null = wahl ?? (zuSpaet ? null : zeit)

  return (
    <>
      <p className="leise">{name}, was tippst du?</p>
      {runde.typ === 'jaNein' ? (
        <Auswahl
          titel="Dein Tipp"
          wert={wahl}
          optionen={[
            { wert: 'ja', titel: 'Ja' },
            { wert: 'nie', titel: 'Nein' },
          ]}
          onWahl={setWahl}
        />
      ) : (
        <>
          <div className="zeitfeld">
            <label htmlFor={id}>Um wie viel Uhr?</label>
            <input
              id={id}
              type="time"
              value={uhrzeit}
              onChange={(e) => {
                setUhrzeit(e.target.value)
                setWahl(null)
              }}
            />
            <p className="meldung" role="status">
              {zuSpaet ? (
                `Zu spät, es zählt nur bis ${alsUhrzeit(runde.ende!)}.`
              ) : zeit !== null && wahl === null ? (
                <span className="leise">
                  {zeit - jetzt < 60_000 ? 'Also genau jetzt' : `Also in ${dauerText(zeit - jetzt)}`}
                </span>
              ) : null}
            </p>
          </div>
          <Auswahl
            titel="Oder"
            wert={wahl}
            optionen={[{ wert: 'nie', titel: 'Passiert nicht' }]}
            onWahl={(w) => {
              setWahl(w)
              setUhrzeit('')
            }}
          />
        </>
      )}
      <div className="fuss">
        <button
          className="knopf haupt"
          disabled={tipp === null}
          onClick={() => onTipp(tipp!)}
        >
          Tipp abgeben
        </button>
      </div>
    </>
  )
}
