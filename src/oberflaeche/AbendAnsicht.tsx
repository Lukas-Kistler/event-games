import type { Dispatch } from 'react'
import { BINGO } from '../inhalte/bingo'
import { textVorrat } from '../inhalte/themen'
import { offeneRunde } from '../logik/runden'
import type { Abend, SpielArt } from '../logik/typen'
import type { Aktion } from '../logik/zustand'
import { Startseite } from './Startseite'
import { BingoSpiel } from './bingo/BingoSpiel'
import { BingoVorbereiten } from './bingo/BingoVorbereiten'
import { neueSaat } from './umgebung'

/** Zeigt den Bildschirm, der während des Abends offen ist. */
export function AbendAnsicht({
  abend,
  tu,
  vor,
  zurueck,
  vergiss,
}: {
  abend: Abend
  tu: Dispatch<Aktion>
  /** Wie `tu`, merkt sich den Schritt aber für die Zurück-Geste. */
  vor: Dispatch<Aktion>
  zurueck: () => void
  vergiss: () => void
}) {
  const { ansicht, entwurf, event, derbheit, spieler } = abend
  const runde = offeneRunde(abend)

  const vorbereiten = (spiel: SpielArt): Aktion => ({
    art: 'spielVorbereiten',
    spiel,
    vorrat: textVorrat(BINGO, event, derbheit),
    saat: neueSaat(),
    jetzt: Date.now(),
  })

  if (runde) {
    const gemeinsam = {
      spieler,
      tu,
      zurueck,
      onNochmal: () => tu(vorbereiten(runde.art)),
      onLoeschen: () => {
        vergiss()
        tu({ art: 'rundeVerwerfen', id: runde.id })
      },
    }
    return <BingoSpiel key={runde.id} runde={runde} {...gemeinsam} />
  }

  if (ansicht.art === 'entwurf' && entwurf) {
    return (
      <BingoVorbereiten
        entwurf={entwurf}
        derbheit={derbheit}
        vorrat={textVorrat(BINGO, event, derbheit)}
        tu={tu}
        zurueck={zurueck}
      />
    )
  }

  return <Startseite abend={abend} tu={tu} vor={vor} onSpiel={(s) => vor(vorbereiten(s))} />
}
