import { useState } from 'react'
import type { Dispatch } from 'react'
import { MAX_AUFGABE, kannAufgabenStarten, mitEigener } from '../../logik/aufgaben'
import type { AufgabenEntwurf, Derbheit, Spieler } from '../../logik/typen'
import type { Aktion } from '../../logik/zustand'
import { Auswahl } from '../Auswahl'
import { EigenerEintrag } from '../Eintraege'
import { EinsatzFeld } from '../EinsatzFeld'
import { Schirm } from '../Schirm'
import { Kreuz } from '../Symbole'
import { ZeitWahl } from '../ZeitWahl'
import { punkteText } from '../rundenText'
import { neueId, neueSaat } from '../umgebung'

export function AufgabenVorbereiten({
  entwurf,
  spieler,
  derbheit,
  tu,
  zurueck,
}: {
  entwurf: AufgabenEntwurf
  spieler: readonly Spieler[]
  derbheit: Derbheit
  tu: Dispatch<Aktion>
  zurueck: () => void
}) {
  const { limit, eigene, einsatz } = entwurf
  const [punkte, setPunkte] = useState(2)
  const aendere = (neu: Partial<Omit<AufgabenEntwurf, 'art'>>) =>
    tu({ art: 'entwurfGeaendert', neu })

  return (
    <Schirm titel="Real-Life-Aufgaben" onZurueck={zurueck}>
      <p>Jeder zieht eine Aufgabe, passend zum Event. Je mutiger, desto mehr Punkte.</p>
      <ZeitWahl limit={limit} onWahl={(l) => aendere({ limit: l })} />
      <EinsatzFeld wert={einsatz} derbheit={derbheit} onAendern={(e) => aendere({ einsatz: e })} />

      <details className="mehr">
        <summary>Eigene Aufgaben</summary>
        <Auswahl
          titel="So viel ist sie wert"
          wert={punkte}
          optionen={[1, 2, 3].map((p) => ({ wert: p, titel: punkteText(p) }))}
          onWahl={setPunkte}
        />
        <EigenerEintrag
          titel="Aufgabe"
          alle={[...eigene, ...entwurf.topf].map((a) => a.text)}
          maxLaenge={MAX_AUFGABE}
          onDazu={(text) => aendere({ eigene: mitEigener(entwurf, { text, punkte }) })}
        />
        <ul className="eintraege">
          {eigene.map((a) => (
            <li key={a.text}>
              <span className="eintrag-text">
                {a.text}
                <small>{punkteText(a.punkte)}</small>
              </span>
              <button
                className="knopf bild"
                aria-label={`„${a.text}“ löschen`}
                onClick={() => aendere({ eigene: eigene.filter((x) => x !== a) })}
              >
                <Kreuz />
              </button>
            </li>
          ))}
        </ul>
        <p className="feldhilfe">Eigene kommen sicher dran. Wer sie bekommt, ist Zufall.</p>
      </details>

      <div className="fuss klebt">
        <button
          className="knopf haupt"
          disabled={!kannAufgabenStarten(entwurf, spieler)}
          onClick={() =>
            tu({ art: 'rundeStarten', id: neueId(), saat: neueSaat(), jetzt: Date.now() })
          }
        >
          Aufgaben ziehen
        </button>
      </div>
    </Schirm>
  )
}
