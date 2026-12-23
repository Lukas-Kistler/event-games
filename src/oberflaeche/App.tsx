import { useCallback, useEffect, useReducer, useState } from 'react'
import { fotoIds } from '../logik/foto'
import { lade, sichere } from '../logik/speicher'
import { reduziere, startZustand } from '../logik/zustand'
import type { Aktion } from '../logik/zustand'
import { Abschluss } from './Abschluss'
import { Einrichten } from './Einrichten'
import { AbendAnsicht } from './AbendAnsicht'
import { raeumeFotosAuf } from './foto/fotos'
import { neueId } from './umgebung'
import { useVerlauf } from './verlauf'

function ablage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function App() {
  const [zustand, tu] = useReducer(reduziere, null, () => {
    const a = ablage()
    return a ? lade(a) : startZustand()
  })
  const [gesichert, setGesichert] = useState(true)

  useEffect(() => {
    const a = ablage()
    setGesichert(a !== null && sichere(a, zustand))
  }, [zustand])

  // Fotos von gelöschten Runden und alten Abenden sollen nicht auf dem Handy liegen bleiben.
  const fotos = fotoIds(zustand.abend).join(' ')
  useEffect(() => {
    void raeumeFotosAuf(fotos.split(' ')).catch(() => {})
  }, [fotos])

  const { merke, zurueck, vergiss } = useVerlauf(
    useCallback(() => tu({ art: 'zurueck' }), []),
  )
  const vor = (aktion: Aktion) => {
    merke()
    tu(aktion)
  }

  const { entwurf, abend } = zustand

  return (
    <>
      {!gesichert && (
        <p className="warnung" role="alert">
          Dein Browser speichert hier nichts. Lass die App offen, sonst ist der Abend weg.
        </p>
      )}
      {!abend ? (
        <Einrichten
          entwurf={entwurf}
          tu={tu}
          vor={vor}
          zurueck={zurueck}
          onStart={() => {
            vergiss()
            tu({
              art: 'abendStarten',
              ids: entwurf.namen.map(neueId),
              jetzt: Date.now(),
            })
            // Bittet den Browser, den Spielstand nicht von selbst aufzuräumen.
            void navigator.storage?.persist?.().catch(() => false)
          }}
        />
      ) : abend.beendet === null ? (
        <AbendAnsicht abend={abend} tu={tu} vor={vor} zurueck={zurueck} vergiss={vergiss} />
      ) : (
        <Abschluss abend={abend} tu={tu} />
      )}
    </>
  )
}
