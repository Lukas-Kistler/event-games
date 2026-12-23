import { useEffect, useState } from 'react'

/** Alles, was von außen kommt: IDs, Zufall, Uhrzeit, Vibration. Die Spiellogik bekommt es übergeben. */
export const neueId = () => crypto.randomUUID()
export const neueSaat = () => crypto.getRandomValues(new Uint32Array(1))[0]!

export function vibriere() {
  navigator.vibrate?.(30)
}

/** Die aktuelle Zeit, die sich alle paar Sekunden und beim Zurückkehren in die App erneuert. */
export function useJetzt(): number {
  const [jetzt, setJetzt] = useState(Date.now)
  useEffect(() => {
    const neu = () => setJetzt(Date.now())
    const uhr = setInterval(neu, 5000)
    document.addEventListener('visibilitychange', neu)
    return () => {
      clearInterval(uhr)
      document.removeEventListener('visibilitychange', neu)
    }
  }, [])
  return jetzt
}
