import { useEffect, useState } from 'react'
import { ladeFoto } from './fotos'

/** Zeigt ein gespeichertes Foto. Fehlt es, bleibt die Stelle leer. */
export function FotoBild({ id, alt }: { id: string; alt: string }) {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let weg = false
    let adresse: string | null = null
    ladeFoto(id)
      .then((foto) => {
        if (weg || !foto) return
        adresse = URL.createObjectURL(foto)
        setUrl(adresse)
      })
      .catch(() => {})
    return () => {
      weg = true
      if (adresse) URL.revokeObjectURL(adresse)
    }
  }, [id])

  return url && <img src={url} alt={alt} />
}
