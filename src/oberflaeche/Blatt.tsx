import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

/**
 * Fenster, das von unten hereinkommt. Als <dialog> hält es den Fokus fest
 * und schließt sich auf Android auch mit der Zurück-Geste.
 */
export function Blatt({
  titel,
  onZu,
  children,
}: {
  titel: string
  onZu: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    // Sonst springt eine lange Liste zum ersten Knopf und die Überschrift verschwindet.
    dialog.querySelector('h2')!.focus()
    dialog.scrollTop = 0
  }, [])

  return (
    <dialog
      ref={ref}
      className="blatt"
      aria-label={titel}
      onClose={onZu}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div className="blatt-inhalt">
        <h2 tabIndex={-1}>{titel}</h2>
        {children}
      </div>
    </dialog>
  )
}
