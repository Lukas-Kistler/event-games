import { useCallback, useEffect, useRef } from 'react'

/**
 * Verbindet die Schritte beim Einrichten mit der Zurück-Geste des Handys.
 * Ohne das würde sie die App schließen, statt einen Schritt zurückzugehen.
 */
export function useVerlauf(onZurueck: () => void) {
  const tiefe = useRef(0)
  const wartet = useRef(false)
  const ueberspringen = useRef(false)
  const rueckruf = useRef(onZurueck)

  useEffect(() => {
    rueckruf.current = onZurueck
  })

  useEffect(() => {
    const beiPop = () => {
      wartet.current = false
      if (ueberspringen.current) {
        ueberspringen.current = false
        return
      }
      tiefe.current = Math.max(0, tiefe.current - 1)
      rueckruf.current()
    }
    addEventListener('popstate', beiPop)
    return () => removeEventListener('popstate', beiPop)
  }, [])

  const merke = useCallback(() => {
    history.pushState(null, '')
    tiefe.current++
  }, [])

  const zurueck = useCallback(() => {
    if (wartet.current) return
    if (tiefe.current > 0) {
      wartet.current = true
      history.back()
    } else {
      // Nach einem Neuladen kennt der Browser unsere Schritte nicht mehr.
      rueckruf.current()
    }
  }, [])

  const vergiss = useCallback(() => {
    if (tiefe.current === 0) return
    ueberspringen.current = true
    history.go(-tiefe.current)
    tiefe.current = 0
  }, [])

  return { merke, zurueck, vergiss }
}
