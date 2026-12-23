import { useId, useState } from 'react'
import type { Dispatch } from 'react'
import { MAX_FRAGE, kannPrognoseStarten, typDerFrage } from '../../logik/prognose'
import type { Derbheit, PrognoseEntwurf } from '../../logik/typen'
import { ausSaat, ziehe } from '../../logik/zufall'
import type { Vorschlag } from '../../logik/zufall'
import type { Aktion } from '../../logik/zustand'
import { Auswahl } from '../Auswahl'
import { EinsatzFeld } from '../EinsatzFeld'
import { Schirm } from '../Schirm'
import { neueId, neueSaat } from '../umgebung'

const JE_SEITE = 5

export function PrognoseVorbereiten({
  entwurf,
  derbheit,
  vorrat,
  tu,
  zurueck,
}: {
  entwurf: PrognoseEntwurf
  derbheit: Derbheit
  vorrat: readonly Vorschlag[]
  tu: Dispatch<Aktion>
  zurueck: () => void
}) {
  const { frage, typ, ende, einsatz } = entwurf
  const frageId = useId()
  const endeId = useId()
  const [stapel] = useState(() => ziehe(vorrat, vorrat.length, ausSaat(neueSaat())))
  const [ab, setAb] = useState(0)
  const seite = stapel.slice(ab, ab + JE_SEITE)
  const aendere = (neu: Partial<Omit<PrognoseEntwurf, 'art'>>) =>
    tu({ art: 'entwurfGeaendert', neu })

  return (
    <Schirm titel="Live-Prognosen" onZurueck={zurueck}>
      <div>
        <label htmlFor={frageId} className="feldname">
          Was tippt ihr?
        </label>
        <textarea
          id={frageId}
          rows={2}
          maxLength={MAX_FRAGE}
          placeholder="Eigene Frage oder ein Vorschlag von unten"
          value={frage}
          onChange={(e) => {
            const neu = e.target.value
            // Nur beim Wechsel zu „Wann …“ und zurück, sonst gilt die eigene Wahl.
            const wechsel = typDerFrage(neu) !== typDerFrage(frage)
            aendere({ frage: neu, typ: wechsel ? typDerFrage(neu) : typ })
          }}
        />
      </div>

      <section>
        <div className="abschnittkopf">
          <h2>Vorschläge</h2>
          {stapel.length > JE_SEITE && (
            <button
              className="knopf text"
              onClick={() => setAb(ab + JE_SEITE < stapel.length ? ab + JE_SEITE : 0)}
            >
              Andere zeigen
            </button>
          )}
        </div>
        <ul className="vorschlaege">
          {seite.map(({ text }) => (
            <li key={text}>
              <button
                aria-pressed={text === frage}
                onClick={() => aendere({ frage: text, typ: typDerFrage(text) })}
              >
                {text}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Auswahl
        titel="So wird getippt"
        wert={typ}
        optionen={[
          { wert: 'jaNein', titel: 'Ja oder Nein' },
          { wert: 'uhrzeit', titel: 'Uhrzeit' },
        ]}
        onWahl={(t) => aendere({ typ: t })}
      />
      <div className="zeitfeld">
        <label htmlFor={endeId}>Muss passieren bis, wenn ihr wollt</label>
        <div className="zeitfeld-zeile">
          <input
            id={endeId}
            type="time"
            value={ende}
            onChange={(e) => aendere({ ende: e.target.value })}
          />
          {ende && (
            <button className="knopf text" onClick={() => aendere({ ende: '' })}>
              Ohne Ende
            </button>
          )}
        </div>
      </div>
      <EinsatzFeld wert={einsatz} derbheit={derbheit} onAendern={(e) => aendere({ einsatz: e })} />

      <div className="klebt">
        <button
          className="knopf haupt"
          disabled={!kannPrognoseStarten(entwurf)}
          onClick={() =>
            tu({ art: 'rundeStarten', id: neueId(), saat: neueSaat(), jetzt: Date.now() })
          }
        >
          {frage.trim() ? 'Jetzt tippen' : 'Erst eine Frage wählen'}
        </button>
      </div>
    </Schirm>
  )
}
