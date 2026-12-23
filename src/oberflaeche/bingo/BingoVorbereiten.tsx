import { useId, useState } from 'react'
import type { Dispatch } from 'react'
import {
  EMPFOHLEN,
  FELDER,
  MAX_EINTRAEGE,
  MAX_ZIEL,
  kannBingoStarten,
} from '../../logik/bingo'
import { MAX_EINTRAGSLAENGE, pruefeEintrag } from '../../logik/eintrag'
import type { BingoEntwurf, Derbheit } from '../../logik/typen'
import type { Vorschlag } from '../../logik/zufall'
import type { Aktion } from '../../logik/zustand'
import { Auswahl } from '../Auswahl'
import { EinsatzFeld } from '../EinsatzFeld'
import { Schirm } from '../Schirm'
import { Kreuz, Wuerfel } from '../Symbole'
import { neueId, neueSaat } from '../umgebung'

function EintragZeile({
  text,
  alle,
  tu,
  onWuerfeln,
}: {
  text: string
  alle: readonly string[]
  tu: Dispatch<Aktion>
  onWuerfeln: () => void
}) {
  const [neu, setNeu] = useState(text)
  return (
    <li>
      <input
        aria-label={`Eintrag „${text}“ ändern`}
        value={neu}
        maxLength={MAX_EINTRAGSLAENGE}
        autoComplete="off"
        enterKeyHint="done"
        onChange={(e) => setNeu(e.target.value)}
        onBlur={() => {
          if (pruefeEintrag(neu, alle.filter((e) => e !== text))) setNeu(text)
          else tu({ art: 'bingoEintragGeaendert', alt: text, neu })
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
      />
      <button className="knopf bild" aria-label={`„${text}“ neu würfeln`} onClick={onWuerfeln}>
        <Wuerfel />
      </button>
      <button
        className="knopf bild"
        aria-label={`„${text}“ löschen`}
        onClick={() => tu({ art: 'bingoEintragWeg', text })}
      >
        <Kreuz />
      </button>
    </li>
  )
}

function EigenerEintrag({ alle, tu }: { alle: readonly string[]; tu: Dispatch<Aktion> }) {
  const [text, setText] = useState('')
  const [doppelt, setDoppelt] = useState(false)
  const id = useId()

  const eintragen = () => {
    const fehler = pruefeEintrag(text, alle)
    setDoppelt(fehler === 'doppelt')
    if (fehler) return
    tu({ art: 'bingoEintragDazu', text })
    setText('')
  }

  return (
    <form
      className="namenfeld"
      onSubmit={(e) => {
        e.preventDefault()
        eintragen()
      }}
    >
      <label htmlFor={id}>Eigener Eintrag</label>
      <div className="namenfeld-zeile">
        <input
          id={id}
          value={text}
          maxLength={MAX_EINTRAGSLAENGE}
          autoComplete="off"
          enterKeyHint="next"
          onChange={(e) => {
            setText(e.target.value)
            setDoppelt(false)
          }}
          onBlur={eintragen}
        />
        <button className="knopf zweit">Dazu</button>
      </div>
      <p className="meldung" role="status">
        {doppelt && 'Den Eintrag gibt es schon.'}
      </p>
    </form>
  )
}

export function BingoVorbereiten({
  entwurf,
  derbheit,
  vorrat,
  tu,
  zurueck,
}: {
  entwurf: BingoEntwurf
  derbheit: Derbheit
  vorrat: readonly Vorschlag[]
  tu: Dispatch<Aktion>
  zurueck: () => void
}) {
  const { modus, eintraege, linien, ende, einsatz } = entwurf
  const n = eintraege.length
  const endeId = useId()
  const wuerfeln = (text: string | null) =>
    tu({ art: 'bingoGewuerfelt', text, vorrat, saat: neueSaat() })

  return (
    <Schirm titel="Moment-Bingo" onZurueck={zurueck}>
      <Auswahl
        titel="Wie spielt ihr?"
        wert={modus}
        optionen={[
          { wert: 'einzeln', titel: 'Jeder eine Karte' },
          { wert: 'gemeinsam', titel: 'Alle zusammen' },
        ]}
        onWahl={(m) => tu({ art: 'entwurfGeaendert', neu: { modus: m } })}
      />
      {modus === 'gemeinsam' && (
        <>
          <Auswahl
            titel="So viele Reihen, Spalten oder Diagonalen"
            wert={linien}
            optionen={Array.from({ length: MAX_ZIEL }, (_, i) => ({
              wert: i + 1,
              titel: String(i + 1),
            }))}
            onWahl={(l) => tu({ art: 'entwurfGeaendert', neu: { linien: l } })}
          />
          <div className="zeitfeld">
            <label htmlFor={endeId}>Geschafft bis</label>
            <input
              id={endeId}
              type="time"
              value={ende}
              onChange={(e) => tu({ art: 'entwurfGeaendert', neu: { ende: e.target.value } })}
            />
          </div>
        </>
      )}
      <EinsatzFeld
        wert={einsatz}
        derbheit={derbheit}
        onAendern={(text) => tu({ art: 'entwurfGeaendert', neu: { einsatz: text } })}
      />

      <section>
        <div className="abschnittkopf">
          <h2>{n} Einträge</h2>
          <button className="knopf text" onClick={() => wuerfeln(null)}>
            Alle neu würfeln
          </button>
        </div>
        {n < MAX_EINTRAEGE && <EigenerEintrag alle={eintraege} tu={tu} />}
        <ul className="eintraege">
          {eintraege.map((text) => (
            <EintragZeile
              key={text}
              text={text}
              alle={eintraege}
              tu={tu}
              onWuerfeln={() => wuerfeln(text)}
            />
          ))}
        </ul>
      </section>

      <div className="fuss klebt">
        {n < FELDER ? (
          <p>Es fehlen noch {FELDER - n} Einträge.</p>
        ) : (
          n < EMPFOHLEN &&
          modus === 'einzeln' && <p>Mit so wenigen Einträgen ähneln sich die Karten stark.</p>
        )}
        <button
          className="knopf haupt"
          disabled={!kannBingoStarten(entwurf)}
          onClick={() =>
            tu({ art: 'rundeStarten', id: neueId(), saat: neueSaat(), jetzt: Date.now() })
          }
        >
          {modus === 'einzeln' ? 'Karten verteilen' : 'Karte aufdecken'}
        </button>
      </div>
    </Schirm>
  )
}
