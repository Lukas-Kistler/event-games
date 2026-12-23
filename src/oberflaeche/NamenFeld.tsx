import { useId, useRef, useState } from 'react'
import { MAX_NAMENSLAENGE, MAX_SPIELER, pruefeName } from '../logik/spieler'

/** Eingabe für neue Mitspieler. Bleibt nach dem Eintragen offen für den nächsten Namen. */
export function NamenFeld({
  beschriftung = 'Name',
  vergeben,
  voll,
  onDazu,
}: {
  beschriftung?: string
  vergeben: readonly string[]
  voll: boolean
  onDazu: (name: string) => void
}) {
  const [text, setText] = useState('')
  const [meldung, setMeldung] = useState('')
  const feld = useRef<HTMLInputElement>(null)
  const id = useId()

  if (voll) return <p className="leise">Mehr als {MAX_SPIELER} gehen nicht gleichzeitig.</p>

  const eintragen = () => {
    const fehler = pruefeName(text, vergeben)
    if (fehler === 'leer') return
    if (fehler === 'doppelt') {
      setMeldung('Den Namen gibt es schon. Nimm einen Spitznamen.')
      return
    }
    onDazu(text)
    setText('')
    setMeldung('')
  }

  return (
    <form
      className="namenfeld"
      onSubmit={(e) => {
        e.preventDefault()
        eintragen()
        feld.current?.focus()
      }}
    >
      <label htmlFor={id}>{beschriftung}</label>
      <div className="namenfeld-zeile">
        <input
          ref={feld}
          id={id}
          value={text}
          maxLength={MAX_NAMENSLAENGE}
          autoComplete="off"
          autoCapitalize="words"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          aria-describedby={`${id}-meldung`}
          onChange={(e) => {
            setText(e.target.value)
            setMeldung('')
          }}
          // Wer „Dazu“ vergisst und gleich weitertippt, verliert den Namen nicht.
          onBlur={eintragen}
        />
        <button type="submit" className="knopf zweit">
          Dazu
        </button>
      </div>
      <p id={`${id}-meldung`} className="meldung" role="status">
        {meldung}
      </p>
    </form>
  )
}
