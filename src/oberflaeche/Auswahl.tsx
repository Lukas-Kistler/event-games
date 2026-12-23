import { useId } from 'react'

/** Wenige kurze Möglichkeiten nebeneinander, genau eine ist gewählt. */
export function Auswahl<T extends string | number>({
  titel,
  wert,
  optionen,
  onWahl,
}: {
  titel: string
  wert: T | null
  optionen: readonly { wert: T; titel: string }[]
  onWahl: (wert: T) => void
}) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="feldname">
        {titel}
      </p>
      <div className="auswahl">
        {optionen.map((o) => (
          <button key={o.wert} aria-pressed={o.wert === wert} onClick={() => onWahl(o.wert)}>
            {o.titel}
          </button>
        ))}
      </div>
    </div>
  )
}
