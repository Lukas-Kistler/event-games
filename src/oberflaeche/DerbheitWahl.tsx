import { DERBHEITEN } from '../inhalte/texte'
import type { Derbheit } from '../logik/typen'
import { Striche } from './Striche'

export function DerbheitWahl({
  aktuell,
  onWahl,
}: {
  aktuell: Derbheit | null
  onWahl: (d: Derbheit) => void
}) {
  return (
    <div className="zeilen">
      {DERBHEITEN.map(({ wert, titel, text }, i) => (
        <button
          key={wert}
          className="zeile"
          aria-pressed={aktuell === wert}
          onClick={() => onWahl(wert)}
        >
          <span>
            <strong>{titel}</strong>
            <small>{text}</small>
          </span>
          <Striche anzahl={i + 1} />
        </button>
      ))}
    </div>
  )
}
