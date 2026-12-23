import { useEffect, useState } from 'react'

const WEG = 'event-games-hinweis-weg'

interface InstallFrage extends Event {
  prompt: () => Promise<unknown>
}

function istInstalliert(): boolean {
  return (
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as { standalone?: boolean }).standalone === true
  )
}

function istApple(): boolean {
  // iPads geben sich als Mac aus, haben aber einen Touchscreen.
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  )
}

function schonWeg(): boolean {
  try {
    return localStorage.getItem(WEG) !== null
  } catch {
    return false
  }
}

/**
 * Auf dem iPhone teilen sich Safari und die installierte App keinen Speicher.
 * Darum kommt der Hinweis ganz am Anfang, bevor ein Abend läuft.
 */
export function InstallHinweis() {
  const [weg, setWeg] = useState(schonWeg)
  const [frage, setFrage] = useState<InstallFrage | null>(null)

  useEffect(() => {
    const merken = (e: Event) => {
      e.preventDefault()
      setFrage(e as InstallFrage)
    }
    const fertig = () => setWeg(true)
    addEventListener('beforeinstallprompt', merken)
    addEventListener('appinstalled', fertig)
    return () => {
      removeEventListener('beforeinstallprompt', merken)
      removeEventListener('appinstalled', fertig)
    }
  }, [])

  const apple = istApple()
  if (weg || istInstalliert() || (!apple && !frage)) return null

  const ausblenden = () => {
    setWeg(true)
    try {
      localStorage.setItem(WEG, '1')
    } catch {
      // Dann kommt der Hinweis beim nächsten Mal eben wieder.
    }
  }

  return (
    <aside className="hinweis">
      <p>
        {apple
          ? 'Leg die App zuerst auf den Startbildschirm: „Teilen“ (oft hinter den drei Punkten), dann „Zum Home-Bildschirm“. Ein hier begonnener Abend fehlt dort sonst.'
          : 'Leg dir die App auf den Startbildschirm. Dann läuft sie auch ohne Netz.'}
      </p>
      <div className="hinweis-knoepfe">
        {frage && (
          <button
            className="knopf zweit"
            onClick={() => {
              void frage.prompt()
              setFrage(null)
            }}
          >
            Installieren
          </button>
        )}
        <button className="knopf text" onClick={ausblenden}>
          Ausblenden
        </button>
      </div>
    </aside>
  )
}
