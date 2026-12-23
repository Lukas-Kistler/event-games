import type { Dispatch } from 'react'
import { BINGO } from '../inhalte/bingo'
import { PROGNOSEN } from '../inhalte/prognosen'
import { textVorrat } from '../inhalte/themen'
import { WOERTER } from '../inhalte/woerter'
import { neuerBingoEntwurf } from '../logik/bingo'
import { neuerPrognoseEntwurf } from '../logik/prognose'
import { offeneRunde } from '../logik/runden'
import { neuerWoerterEntwurf } from '../logik/woerter'
import type { Abend, SpielArt, SpielEntwurf } from '../logik/typen'
import type { Aktion } from '../logik/zustand'
import { Startseite } from './Startseite'
import { BingoSpiel } from './bingo/BingoSpiel'
import { BingoVorbereiten } from './bingo/BingoVorbereiten'
import { OffenePrognosen } from './prognose/OffenePrognosen'
import { PrognoseErgebnis } from './prognose/PrognoseErgebnis'
import { PrognoseVorbereiten } from './prognose/PrognoseVorbereiten'
import { neueSaat } from './umgebung'
import { WoerterSpiel } from './woerter/WoerterSpiel'
import { WoerterVorbereiten } from './woerter/WoerterVorbereiten'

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

  const neuerEntwurf = (spiel: SpielArt): SpielEntwurf => {
    switch (spiel) {
      case 'bingo':
        return neuerBingoEntwurf(textVorrat(BINGO, event, derbheit), neueSaat(), Date.now())
      case 'prognose':
        return neuerPrognoseEntwurf(textVorrat(PROGNOSEN, event, derbheit), abend, neueSaat())
      case 'woerter':
        return neuerWoerterEntwurf(WOERTER, abend, neueSaat())
    }
  }
  const vorbereiten = (spiel: SpielArt): Aktion => ({
    art: 'spielVorbereiten',
    entwurf: neuerEntwurf(spiel),
  })

  const prognosen = abend.runden.filter((r) => r.art === 'prognose')
  if (ansicht.art === 'prognosen' || (runde?.art === 'prognose' && runde.beendet === null)) {
    return (
      <OffenePrognosen
        runden={prognosen}
        spieler={spieler}
        tu={tu}
        zurueck={zurueck}
        onNeue={() => tu(vorbereiten('prognose'))}
      />
    )
  }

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
    switch (runde.art) {
      case 'bingo':
        return <BingoSpiel key={runde.id} runde={runde} {...gemeinsam} />
      case 'prognose':
        return <PrognoseErgebnis key={runde.id} runde={runde} {...gemeinsam} />
      case 'woerter':
        return <WoerterSpiel key={runde.id} runde={runde} {...gemeinsam} />
    }
  }

  if (ansicht.art === 'entwurf' && entwurf) {
    const gemeinsam = { derbheit, tu, zurueck }
    switch (entwurf.art) {
      case 'bingo':
        return (
          <BingoVorbereiten
            entwurf={entwurf}
            vorrat={textVorrat(BINGO, event, derbheit)}
            {...gemeinsam}
          />
        )
      case 'prognose':
        return (
          <PrognoseVorbereiten
            entwurf={entwurf}
            abend={abend}
            vorrat={textVorrat(PROGNOSEN, event, derbheit)}
            {...gemeinsam}
          />
        )
      case 'woerter':
        return <WoerterVorbereiten entwurf={entwurf} spieler={spieler} {...gemeinsam} />
    }
  }

  return <Startseite abend={abend} tu={tu} vor={vor} onSpiel={(s) => vor(vorbereiten(s))} />
}
