import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

/** Ein Bildschirm mit Überschrift und Zurück-Knopf. */
export function Schirm({
  titel,
  zurueck,
  onZurueck,
  eng = false,
  children,
}: {
  titel: string
  zurueck?: string
  onZurueck?: () => void
  /** Kleiner Kopf für Bildschirme, die viel Platz brauchen */
  eng?: boolean
  children: ReactNode
}) {
  const h1 = useRef<HTMLHeadingElement>(null)
  // Bei jedem neuen Bildschirm liest ein Screenreader die Überschrift vor.
  useEffect(() => {
    scrollTo(0, 0)
    h1.current?.focus()
  }, [])

  return (
    <main className={eng ? 'schirm schirm-eng' : 'schirm'}>
      <header className="kopf">
        {onZurueck && (
          <button className="knopf text zurueck" onClick={onZurueck}>
            {zurueck ?? 'Zurück'}
          </button>
        )}
        <h1 ref={h1} tabIndex={-1} className={titel.length > 32 ? 'lang' : undefined}>
          {titel}
        </h1>
      </header>
      {children}
    </main>
  )
}
