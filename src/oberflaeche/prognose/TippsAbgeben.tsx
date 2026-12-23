import { useId, useState } from 'react'
import { pruefeZeit } from '../../logik/prognose'
import type { PrognoseRunde, Tipp } from '../../logik/typen'
import { MINUTE, alsUhrzeit, istUhrzeit, naechsterZeitpunkt } from '../../logik/zeit'
import { dauerText } from '../rundenText'
import { useJetzt } from '../umgebung'

/** „ja“, „nie“ oder eine Uhrzeit wie „23:50“, so wie sie im Feld steht */
type Eingabe = string

function alsTipp(runde: PrognoseRunde, eingabe: Eingabe, jetzt: number): Tipp | null {
  if (eingabe === 'ja' || eingabe === 'nie') return eingabe
  if (!istUhrzeit(eingabe)) return null
  const zeit = naechsterZeitpunkt(eingabe, jetzt)
  return pruefeZeit(runde, zeit) === null ? zeit : null
}

function FrageFeld({
  runde,
  eingabe,
  jetzt,
  onEingabe,
}: {
  runde: PrognoseRunde
  eingabe: Eingabe
  jetzt: number
  onEingabe: (neu: Eingabe) => void
}) {
  const id = useId()
  const tipp = alsTipp(runde, eingabe, jetzt)
  return (
    <li role="group" aria-labelledby={id}>
      <p id={id} className="frage">
        {runde.frage}
      </p>
      <div className="auswahl">
        {runde.typ === 'jaNein' ? (
          <button aria-pressed={eingabe === 'ja'} onClick={() => onEingabe('ja')}>
            Ja
          </button>
        ) : (
          <input
            type="time"
            aria-label="Uhrzeit"
            value={eingabe === 'nie' ? '' : eingabe}
            onChange={(e) => onEingabe(e.target.value)}
          />
        )}
        <button aria-pressed={eingabe === 'nie'} onClick={() => onEingabe('nie')}>
          {runde.typ === 'jaNein' ? 'Nein' : 'Passiert nicht'}
        </button>
      </div>
      {runde.typ === 'uhrzeit' && (
        <p className="meldung" role="status">
          {typeof tipp === 'number' ? (
            <span className="leise">
              {tipp - jetzt < MINUTE ? 'Also genau jetzt' : `Also in ${dauerText(tipp - jetzt)}`}
            </span>
          ) : (
            istUhrzeit(eingabe) && `Zu spät, es zählt nur bis ${alsUhrzeit(runde.ende!)}.`
          )}
        </p>
      )}
    </li>
  )
}

/** Alle verdeckten Tipps einer Person auf einer Seite */
export function TippsAbgeben({
  runden,
  onFertig,
}: {
  runden: readonly PrognoseRunde[]
  onFertig: (tipps: { id: string; tipp: Tipp }[]) => void
}) {
  const jetzt = useJetzt()
  const [eingaben, setEingaben] = useState<Record<string, Eingabe>>({})
  const tipps = runden.map((r) => ({ id: r.id, tipp: alsTipp(r, eingaben[r.id] ?? '', jetzt) }))
  const offen = tipps.filter((t) => t.tipp === null).length

  return (
    <>
      <ul className="fragebogen">
        {runden.map((r) => (
          <FrageFeld
            key={r.id}
            runde={r}
            eingabe={eingaben[r.id] ?? ''}
            jetzt={jetzt}
            onEingabe={(neu) => setEingaben((e) => ({ ...e, [r.id]: neu }))}
          />
        ))}
      </ul>
      <div className="fuss">
        <button
          className="knopf haupt"
          disabled={offen > 0}
          onClick={() => onFertig(tipps as { id: string; tipp: Tipp }[])}
        >
          {offen > 0 && runden.length > 1 ? `Noch ${offen} offen` : 'Tipps abgeben'}
        </button>
      </div>
    </>
  )
}
