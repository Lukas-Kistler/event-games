import { useEffect, useState } from 'react'
import type { Dispatch } from 'react'
import { fotoEnde, fotoLinien, fotoPunkte } from '../../logik/foto'
import { aktive } from '../../logik/spieler'
import type { FotoFund, FotoRunde, Spieler } from '../../logik/typen'
import type { Aktion } from '../../logik/zustand'
import { Auswahl } from '../Auswahl'
import { Blatt } from '../Blatt'
import { RundenErgebnis } from '../RundenErgebnis'
import { Schirm } from '../Schirm'
import { fotoErgebnis, nameVon, restText } from '../rundenText'
import { neueId, useJetzt, vibriere } from '../umgebung'
import { FotoBild } from './FotoBild'
import { sichereFoto, verkleinere } from './fotos'

function Karte({
  runde,
  onFeld,
}: {
  runde: FotoRunde
  onFeld: (feld: string) => void
}) {
  const inLinie = new Set(fotoLinien(runde).flat())
  return (
    <div className="fotokarte">
      {runde.felder.map((feld, i) => {
        const fund = runde.funde.find((f) => f.feld === feld)
        return (
          <button
            key={feld}
            className={inLinie.has(i) ? 'in-linie' : undefined}
            aria-pressed={fund !== undefined}
            onClick={() => onFeld(feld)}
          >
            {fund?.fotoId && <FotoBild id={fund.fotoId} alt="" />}
            <span>{feld}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Kamera öffnen, Bild ansehen, Finder eintragen */
function Finden({
  feld,
  spieler,
  onZu,
  onFund,
}: {
  feld: string
  spieler: readonly Spieler[]
  onZu: () => void
  onFund: (fund: FotoFund) => void
}) {
  const [foto, setFoto] = useState<{ bild: Blob; url: string } | null>(null)
  const [wer, setWer] = useState<string | null>(null)
  const [stand, setStand] = useState<'bereit' | 'laedt' | 'fehler'>('bereit')

  useEffect(() => () => void (foto && URL.revokeObjectURL(foto.url)), [foto])

  const nimm = async (datei: File | undefined) => {
    if (!datei) return
    setStand('laedt')
    try {
      const bild = await verkleinere(datei)
      setFoto({ bild, url: URL.createObjectURL(bild) })
      setStand('bereit')
    } catch {
      setStand('fehler')
    }
  }
  const zaehlt = async () => {
    setStand('laedt')
    const id = neueId()
    // Ist der Speicher voll, zählt der Fund trotzdem, nur eben ohne Bild.
    const gesichert = await sichereFoto(id, foto!.bild).then(
      () => true,
      () => false,
    )
    vibriere()
    onFund({ feld, spielerId: wer!, fotoId: gesichert ? id : null })
  }

  return (
    <Blatt titel={feld} onZu={onZu}>
      {foto && <img className="foto-gross" src={foto.url} alt={`Foto: ${feld}`} />}
      <label className={foto ? 'knopf text kamera' : 'knopf haupt kamera'}>
        {foto ? 'Neues Foto' : stand === 'laedt' ? 'Moment …' : 'Foto machen'}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            void nimm(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </label>
      {stand === 'fehler' && <p className="meldung">Das Foto ließ sich nicht öffnen.</p>}
      {foto && (
        <>
          <Auswahl
            titel="Wer hat’s gefunden?"
            wert={wer}
            optionen={spieler.map((s) => ({ wert: s.id, titel: s.name }))}
            onWahl={setWer}
            frei
          />
          <button
            className="knopf haupt"
            disabled={wer === null || stand === 'laedt'}
            onClick={() => void zaehlt()}
          >
            Zählt
          </button>
        </>
      )}
      <form method="dialog">
        <button className="knopf text">Schließen</button>
      </form>
    </Blatt>
  )
}

export function FotoSpiel({
  runde,
  spieler,
  tu,
  zurueck,
  onNochmal,
  onLoeschen,
}: {
  runde: FotoRunde
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  zurueck: () => void
  onNochmal: () => void
  onLoeschen: () => void
}) {
  const jetzt = useJetzt()
  const [feld, setFeld] = useState<string | null>(null)
  const { id, funde } = runde
  const zu = () => setFeld(null)
  const fund = funde.find((f) => f.feld === feld)
  const laeuft = runde.beendet === null

  const blatt =
    feld === null ? null : fund ? (
      <Blatt titel={feld} onZu={zu}>
        {fund.fotoId && (
          <div className="foto-gross">
            <FotoBild id={fund.fotoId} alt={`Foto: ${feld}`} />
          </div>
        )}
        <p>Gefunden von {nameVon(fund.spielerId, spieler)}</p>
        <form method="dialog">
          <button className="knopf haupt">Schließen</button>
        </form>
        {laeuft && (
          <button
            className="knopf text"
            onClick={() => {
              tu({ art: 'fotoZurueck', id, feld })
              zu()
            }}
          >
            Fund löschen
          </button>
        )}
      </Blatt>
    ) : (
      laeuft && (
        <Finden
          feld={feld}
          spieler={aktive(spieler)}
          onZu={zu}
          onFund={(neu) => {
            tu({ art: 'fotoGefunden', id, fund: neu })
            zu()
          }}
        />
      )
    )

  if (!laeuft) {
    return (
      <>
        <RundenErgebnis
          titel={`${fotoErgebnis(runde, spieler)}!`}
          runde={runde}
          punkte={fotoPunkte(runde)}
          spieler={spieler}
          tu={tu}
          zurueck={zurueck}
          onNochmal={onNochmal}
          onLoeschen={onLoeschen}
        >
          <Karte runde={runde} onFeld={setFeld} />
        </RundenErgebnis>
        {blatt}
      </>
    )
  }

  const ende = fotoEnde(runde)
  const fertig = funde.length === runde.felder.length || (ende !== null && jetzt >= ende)
  return (
    <Schirm titel="Foto-Bingo" zurueck="Zum Abend" onZurueck={zurueck} eng>
      <p className="spielstand">
        <strong>
          {funde.length} von {runde.felder.length}
        </strong>{' '}
        {restText(ende, jetzt)}
      </p>
      <Karte runde={runde} onFeld={setFeld} />
      <div className="fuss">
        {runde.einsatz && <p>Einsatz: {runde.einsatz}</p>}
        <button
          className={fertig ? 'knopf haupt' : 'knopf zweit'}
          onClick={() => tu({ art: 'rundeBeenden', id, jetzt: Date.now() })}
        >
          Runde beenden
        </button>
      </div>
      {blatt}
    </Schirm>
  )
}
