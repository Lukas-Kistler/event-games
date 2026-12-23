import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

/**
 * Merkt sich, wer gerade das Handy hat. Wird die App verdeckt oder neu geladen,
 * steht wieder der neutrale Bildschirm da, damit niemand etwas Fremdes sieht.
 */
export function useHandyBei() {
  const [bei, setBei] = useState<string | null>(null)
  useEffect(() => {
    const verdecken = () => {
      if (document.hidden) setBei(null)
    }
    document.addEventListener('visibilitychange', verdecken)
    return () => document.removeEventListener('visibilitychange', verdecken)
  }, [])
  return [bei, setBei] as const
}

export function Weitergabe({
  name,
  onBereit,
  children,
}: {
  name: string
  onBereit: () => void
  /** Kleingedrucktes und Nebenwege unter dem Hauptknopf */
  children?: ReactNode
}) {
  return (
    <>
      <p className="weitergabe">
        Gib das Handy an <strong>{name}</strong>
      </p>
      <div className="fuss">
        <button className="knopf haupt" onClick={onBereit}>
          Ich bin {name}
        </button>
        {children}
      </div>
    </>
  )
}
