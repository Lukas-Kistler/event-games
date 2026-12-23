import { useId } from 'react'
import type { Dispatch } from 'react'
import { MAX_MUTPROBE, freieMutproben, kannOddsStarten } from '../../logik/odds'
import { aktive } from '../../logik/spieler'
import type { Abend, OddsEntwurf } from '../../logik/typen'
import { ausSaat, mische } from '../../logik/zufall'
import type { Vorschlag } from '../../logik/zufall'
import type { Aktion } from '../../logik/zustand'
import { Auswahl } from '../Auswahl'
import { Schirm } from '../Schirm'
import { neueId, neueSaat } from '../umgebung'

export function OddsVorbereiten({
  entwurf,
  abend,
  vorrat,
  tu,
  zurueck,
}: {
  entwurf: OddsEntwurf
  abend: Abend
  vorrat: readonly Vorschlag[]
  tu: Dispatch<Aktion>
  zurueck: () => void
}) {
  const { mutprobe, von, fuer } = entwurf
  const id = useId()
  const wahl = aktive(abend.spieler).map((s) => ({ wert: s.id, titel: s.name }))
  const aendere = (neu: Partial<Omit<OddsEntwurf, 'art'>>) => tu({ art: 'entwurfGeaendert', neu })
  const wuerfeln = () => {
    const andere = freieMutproben(vorrat, abend).filter((v) => v.text !== mutprobe)
    const [neu] = mische(andere, ausSaat(neueSaat()))
    if (neu) aendere({ mutprobe: neu.text })
  }

  return (
    <Schirm titel="Odds Game" onZurueck={zurueck}>
      <p>
        Beide wählen heimlich eine Zahl. Ist es dieselbe, muss die herausgeforderte Person ran.
      </p>
      <Auswahl
        titel="Wer fordert heraus?"
        wert={von}
        optionen={wahl}
        // Wählt man die andere Person, tauschen beide einfach die Rollen.
        onWahl={(neu) => aendere(neu === fuer ? { von: neu, fuer: von } : { von: neu })}
        frei
      />
      <Auswahl
        titel="Wen?"
        wert={fuer}
        optionen={wahl}
        onWahl={(neu) => aendere(neu === von ? { fuer: neu, von: fuer } : { fuer: neu })}
        frei
      />
      <div>
        <div className="abschnittkopf">
          <label htmlFor={id}>Wie hoch sind die Chancen, dass du …</label>
          <button className="knopf text" onClick={wuerfeln}>
            Andere
          </button>
        </div>
        <textarea
          id={id}
          rows={3}
          maxLength={MAX_MUTPROBE}
          value={mutprobe}
          onChange={(e) => aendere({ mutprobe: e.target.value })}
        />
        <p className="feldhilfe">Nichts Gefährliches, und kneifen darf man immer.</p>
      </div>
      <div className="fuss klebt">
        <button
          className="knopf haupt"
          disabled={!kannOddsStarten(entwurf, abend.spieler)}
          onClick={() =>
            tu({ art: 'rundeStarten', id: neueId(), saat: neueSaat(), jetzt: Date.now() })
          }
        >
          Herausfordern
        </button>
      </div>
    </Schirm>
  )
}
