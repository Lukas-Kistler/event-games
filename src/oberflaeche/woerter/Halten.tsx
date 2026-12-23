import { useEffect, useState } from 'react'
import { STUFEN } from '../../inhalte/texte'
import type { Wort } from '../../logik/typen'
import { WORT_PUNKTE } from '../../logik/woerter'

/**
 * Zeigt ein Wort nur, solange der Finger darauf liegt. Vorher und nachher steht es
 * auch nicht versteckt auf der Seite.
 */
export function Halten({
  titel,
  wort,
  onGesehen,
}: {
  titel: string
  wort: Wort
  onGesehen?: () => void
}) {
  const [offen, setOffen] = useState(false)
  const auf = () => setOffen(true)
  const zu = () => {
    if (offen) onGesehen?.()
    setOffen(false)
  }

  // Ein Anruf oder der App-Wechsel kann das Loslassen verschlucken.
  useEffect(() => {
    const verdecken = () => setOffen(false)
    document.addEventListener('visibilitychange', verdecken)
    return () => document.removeEventListener('visibilitychange', verdecken)
  }, [])

  return (
    <button
      className="halten"
      aria-label={offen ? undefined : `${titel}: halten zum Ansehen`}
      onPointerDown={auf}
      onPointerUp={zu}
      onPointerCancel={zu}
      onPointerLeave={zu}
      onBlur={zu}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') auf()
      }}
      onKeyUp={zu}
    >
      <span>{titel}</span>
      {offen ? (
        <>
          <strong aria-live="assertive">{wort.text}</strong>
          <small>
            {STUFEN[wort.stufe]}, {WORT_PUNKTE[wort.stufe]}{' '}
            {WORT_PUNKTE[wort.stufe] === 1 ? 'Punkt' : 'Punkte'}
          </small>
        </>
      ) : (
        <em>Halten zum Ansehen</em>
      )}
    </button>
  )
}
