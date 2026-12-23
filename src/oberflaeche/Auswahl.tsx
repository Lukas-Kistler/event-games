import { useId } from 'react'

/** Wenige kurze Möglichkeiten nebeneinander, genau eine ist gewählt. */
export function Auswahl<T extends string | number>({
  titel,
  wert,
  optionen,
  onWahl,
  frei = false,
}: {
  titel: string
  wert: T | null
  optionen: readonly { wert: T; titel: string }[]
  onWahl: (wert: T) => void
  /** Unterschiedlich breit und auf mehreren Zeilen, etwa für Namen */
  frei?: boolean
}) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="feldname">
        {titel}
      </p>
      <div className={frei ? 'auswahl frei' : 'auswahl'}>
        {optionen.map((o) => (
          <button key={o.wert} type="button" aria-pressed={o.wert === wert} onClick={() => onWahl(o.wert)}>
            {o.titel}
          </button>
        ))}
      </div>
    </div>
  )
}
