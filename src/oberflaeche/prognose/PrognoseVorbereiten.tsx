import { useId } from 'react'
import type { Dispatch } from 'react'
import {
  MAX_FRAGE,
  MAX_FRAGEN,
  alsFrage,
  freieFragen,
  kannPrognoseStarten,
} from '../../logik/prognose'
import type { Abend, Derbheit, Frage, PrognoseEntwurf } from '../../logik/typen'
import { ausSaat, ziehe } from '../../logik/zufall'
import type { Vorschlag } from '../../logik/zufall'
import type { Aktion } from '../../logik/zustand'
import { EigenerEintrag, EintragZeile } from '../Eintraege'
import { EinsatzFeld } from '../EinsatzFeld'
import { Schirm } from '../Schirm'
import { neueId, neueSaat } from '../umgebung'

export function PrognoseVorbereiten({
  entwurf,
  abend,
  derbheit,
  vorrat,
  tu,
  zurueck,
}: {
  entwurf: PrognoseEntwurf
  abend: Abend
  derbheit: Derbheit
  vorrat: readonly Vorschlag[]
  tu: Dispatch<Aktion>
  zurueck: () => void
}) {
  const { fragen, ende, einsatz } = entwurf
  const endeId = useId()
  const texte = fragen.map((f) => f.text)
  const frei = freieFragen(vorrat, abend, fragen)
  const setze = (neu: Frage[]) => tu({ art: 'entwurfGeaendert', neu: { fragen: neu } })
  const ersetze = (alt: Frage, neu: Frage) => setze(fragen.map((f) => (f === alt ? neu : f)))
  const ziehEine = () => alsFrage(ziehe(frei, 1, ausSaat(neueSaat()))[0]!.text)
  const voll = fragen.length >= MAX_FRAGEN

  return (
    <Schirm titel="Live-Prognosen" onZurueck={zurueck}>
      <p>Das Handy geht einmal herum, jeder tippt alles in einem Rutsch.</p>
      <section>
        <ul className="eintraege fragen">
          {fragen.map((f) => (
            <EintragZeile
              key={f.text}
              text={f.text}
              alle={texte}
              maxLaenge={MAX_FRAGE}
              lang
              onAendern={(neu) => ersetze(f, alsFrage(neu))}
              onWuerfeln={frei.length > 0 ? () => ersetze(f, ziehEine()) : undefined}
              onWeg={() => setze(fragen.filter((x) => x !== f))}
            >
              <button
                className="fragetyp"
                aria-label={`„${f.text}“: ${f.typ === 'uhrzeit' ? 'Uhrzeit' : 'Ja oder Nein'}, ändern`}
                onClick={() =>
                  ersetze(f, { ...f, typ: f.typ === 'uhrzeit' ? 'jaNein' : 'uhrzeit' })
                }
              >
                {f.typ === 'uhrzeit' ? 'Uhrzeit' : 'Ja oder Nein'}
              </button>
            </EintragZeile>
          ))}
        </ul>
        {!voll && frei.length > 0 && (
          <button className="knopf text" onClick={() => setze([...fragen, ziehEine()])}>
            Noch ein Vorschlag
          </button>
        )}
      </section>
      {!voll && (
        <EigenerEintrag
          titel="Eigene Frage"
          alle={texte}
          maxLaenge={MAX_FRAGE}
          onDazu={(text) => setze([...fragen, alsFrage(text)])}
        />
      )}

      <details className="mehr">
        <summary>Ende und Einsatz</summary>
        <div className="zeitfeld">
          <label htmlFor={endeId}>Muss passieren bis</label>
          <div className="zeitfeld-zeile">
            <input
              id={endeId}
              type="time"
              value={ende}
              onChange={(e) => tu({ art: 'entwurfGeaendert', neu: { ende: e.target.value } })}
            />
            {ende && (
              <button
                className="knopf text"
                onClick={() => tu({ art: 'entwurfGeaendert', neu: { ende: '' } })}
              >
                Ohne Ende
              </button>
            )}
          </div>
        </div>
        <EinsatzFeld
          titel="Einsatz für jede Frage"
          wert={einsatz}
          derbheit={derbheit}
          onAendern={(e) => tu({ art: 'entwurfGeaendert', neu: { einsatz: e } })}
        />
      </details>

      <div className="fuss klebt">
        <button
          className="knopf haupt"
          disabled={!kannPrognoseStarten(entwurf)}
          onClick={() =>
            tu({ art: 'rundeStarten', id: neueId(), saat: neueSaat(), jetzt: Date.now() })
          }
        >
          {fragen.length === 0
            ? 'Erst eine Frage dazu'
            : fragen.length === 1
              ? 'Frage tippen'
              : `${fragen.length} Fragen tippen`}
        </button>
      </div>
    </Schirm>
  )
}
