import { useState } from 'react'
import type { Dispatch } from 'react'
import {
  MAX_NAMENSLAENGE,
  MIN_SPIELER,
  darfPausieren,
  istVoll,
  pruefeName,
} from '../logik/spieler'
import type { Spieler } from '../logik/typen'
import type { Aktion } from '../logik/zustand'
import { Blatt } from './Blatt'
import { NamenFeld } from './NamenFeld'
import { neueId } from './umgebung'

function SpielerZeile({
  spieler,
  alle,
  tu,
}: {
  spieler: Spieler
  alle: readonly Spieler[]
  tu: Dispatch<Aktion>
}) {
  const [text, setText] = useState(spieler.name)
  const gesperrt = spieler.pausiert ? istVoll(alle) : !darfPausieren(alle)

  const uebernehmen = () => {
    const andere = alle.filter((s) => s.id !== spieler.id).map((s) => s.name)
    if (pruefeName(text, andere)) setText(spieler.name)
    else tu({ art: 'spielerUmbenannt', id: spieler.id, name: text })
  }

  return (
    <li className={spieler.pausiert ? 'pausiert' : undefined}>
      <input
        aria-label={`Name von ${spieler.name} ändern`}
        value={text}
        maxLength={MAX_NAMENSLAENGE}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        onChange={(e) => setText(e.target.value)}
        onBlur={uebernehmen}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
      />
      <button
        className="knopf text"
        disabled={gesperrt}
        aria-label={`${spieler.name}: ${spieler.pausiert ? 'wieder dabei' : 'Pause'}`}
        onClick={() =>
          tu({ art: 'spielerPausiert', id: spieler.id, pausiert: !spieler.pausiert })
        }
      >
        {spieler.pausiert ? 'Wieder dabei' : 'Pause'}
      </button>
    </li>
  )
}

export function SpielerBlatt({
  spieler,
  tu,
  onZu,
}: {
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  onZu: () => void
}) {
  return (
    <Blatt titel="Wer ist dabei?" onZu={onZu}>
      <ul className="spielerliste">
        {spieler.map((s) => (
          <SpielerZeile key={s.id} spieler={s} alle={spieler} tu={tu} />
        ))}
      </ul>
      {!darfPausieren(spieler) && (
        <p className="leise">Mindestens {MIN_SPIELER} müssen dabeibleiben.</p>
      )}
      <NamenFeld
        beschriftung="Neu dabei"
        vergeben={spieler.map((s) => s.name)}
        voll={istVoll(spieler)}
        onDazu={(name) => tu({ art: 'spielerDazu', id: neueId(), name })}
      />
      <form method="dialog">
        <button className="knopf haupt">Fertig</button>
      </form>
    </Blatt>
  )
}
