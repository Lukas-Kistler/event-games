/**
 * Die Fotos liegen in einer kleinen Datenbank im Browser (IndexedDB), weil der normale
 * Speicher dafür zu klein ist. Sie verlassen das Handy nie.
 */
const LAGER = 'fotos'
const LAENGSTE_SEITE = 1200

function oeffne(): Promise<IDBDatabase> {
  return new Promise((ja, nein) => {
    const anfrage = indexedDB.open('event-games-fotos', 1)
    anfrage.onupgradeneeded = () => anfrage.result.createObjectStore(LAGER)
    anfrage.onsuccess = () => ja(anfrage.result)
    anfrage.onerror = () => nein(anfrage.error)
  })
}

async function mitLager<T>(
  modus: IDBTransactionMode,
  tue: (lager: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await oeffne()
  try {
    return await new Promise<T>((ja, nein) => {
      const vorgang = db.transaction(LAGER, modus)
      const anfrage = tue(vorgang.objectStore(LAGER))
      vorgang.oncomplete = () => ja(anfrage.result)
      vorgang.onerror = () => nein(vorgang.error)
      vorgang.onabort = () => nein(vorgang.error)
    })
  } finally {
    db.close()
  }
}

/** Verkleinert ein Kamerabild, damit auch ein langer Abend auf das Handy passt. */
export async function verkleinere(datei: Blob): Promise<Blob> {
  const url = URL.createObjectURL(datei)
  try {
    const bild = new Image()
    bild.src = url
    await bild.decode()
    const { naturalWidth: b, naturalHeight: h } = bild
    const mass = Math.min(1, LAENGSTE_SEITE / Math.max(b, h))
    const flaeche = document.createElement('canvas')
    flaeche.width = Math.max(1, Math.round(b * mass))
    flaeche.height = Math.max(1, Math.round(h * mass))
    flaeche.getContext('2d')!.drawImage(bild, 0, 0, flaeche.width, flaeche.height)
    return await new Promise((ja, nein) =>
      flaeche.toBlob((blob) => (blob ? ja(blob) : nein(new Error('leeres Bild'))), 'image/jpeg', 0.75),
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}

// Gespeichert werden die reinen Bytes, weil ältere iPhones mit Blobs in der Datenbank patzen.
export async function sichereFoto(id: string, foto: Blob): Promise<void> {
  const bytes = await foto.arrayBuffer()
  await mitLager('readwrite', (l) => l.put(bytes, id))
}

export async function ladeFoto(id: string): Promise<Blob | null> {
  const bytes: unknown = await mitLager('readonly', (l) => l.get(id))
  return bytes instanceof ArrayBuffer ? new Blob([bytes], { type: 'image/jpeg' }) : null
}

/** Löscht alle Fotos, die zu keiner Runde des Abends mehr gehören. */
export async function raeumeFotosAuf(gebraucht: readonly string[]): Promise<void> {
  const ids = await mitLager('readonly', (l) => l.getAllKeys())
  for (const id of ids) {
    if (!gebraucht.includes(String(id))) await mitLager('readwrite', (l) => l.delete(id))
  }
}
