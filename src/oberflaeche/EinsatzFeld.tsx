import { useId, useState } from 'react'
import { EINSAETZE } from '../inhalte/einsaetze'
import { bisDerbheit } from '../inhalte/themen'
import type { Derbheit } from '../logik/typen'
import { ausSaat, mische } from '../logik/zufall'
import { neueSaat } from './umgebung'

export function EinsatzFeld({
  titel = 'Einsatz, wenn ihr wollt',
  wert,
  derbheit,
  onAendern,
}: {
  titel?: string
  wert: string
  derbheit: Derbheit
  onAendern: (text: string) => void
}) {
  const id = useId()
  const [vorschlaege] = useState(() =>
    mische(bisDerbheit(EINSAETZE, derbheit), ausSaat(neueSaat())).map((e) => e.wert),
  )

  return (
    <div>
      <div className="abschnittkopf">
        <label htmlFor={id}>{titel}</label>
        <button
          className="knopf text"
          onClick={() =>
            onAendern(vorschlaege[(vorschlaege.indexOf(wert) + 1) % vorschlaege.length]!)
          }
        >
          Vorschlag
        </button>
      </div>
      <textarea
        id={id}
        rows={2}
        maxLength={120}
        value={wert}
        onChange={(e) => onAendern(e.target.value)}
      />
    </div>
  )
}
