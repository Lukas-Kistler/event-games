import { useId, useState } from 'react'
import type { ChangeEvent, KeyboardEvent, ReactNode } from 'react'
import { MAX_EINTRAGSLAENGE, pruefeEintrag } from '../logik/eintrag'
import { Kreuz, Wuerfel } from './Symbole'

/** Eine Zeile, die sich ändern, neu würfeln und löschen lässt */
export function EintragZeile({
  text,
  alle,
  maxLaenge = MAX_EINTRAGSLAENGE,
  lang = false,
  onAendern,
  onWuerfeln,
  onWeg,
  children,
}: {
  text: string
  alle: readonly string[]
  maxLaenge?: number
  /** Zwei Zeilen für längere Texte */
  lang?: boolean
  onAendern: (neu: string) => void
  /** Fehlt, wenn es keinen anderen Vorschlag mehr gibt */
  onWuerfeln?: () => void
  onWeg: () => void
  children?: ReactNode
}) {
  const [neu, setNeu] = useState(text)
  const feld = {
    'aria-label': `Eintrag „${text}“ ändern`,
    value: neu,
    maxLength: maxLaenge,
    autoComplete: 'off',
    enterKeyHint: 'done' as const,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setNeu(e.target.value),
    onBlur: () => {
      if (pruefeEintrag(neu, alle.filter((e) => e !== text))) setNeu(text)
      else if (neu !== text) onAendern(neu)
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === 'Enter') e.currentTarget.blur()
    },
  }
  return (
    <li>
      <div className="eintrag-feld">
        {lang ? <textarea rows={2} {...feld} /> : <input {...feld} />}
        {children}
      </div>
      {onWuerfeln && (
        <button className="knopf bild" aria-label={`„${text}“ neu würfeln`} onClick={onWuerfeln}>
          <Wuerfel />
        </button>
      )}
      <button className="knopf bild" aria-label={`„${text}“ löschen`} onClick={onWeg}>
        <Kreuz />
      </button>
    </li>
  )
}

/** Eingabe für etwas Eigenes. Bleibt offen für den nächsten Eintrag. */
export function EigenerEintrag({
  titel = 'Eigener Eintrag',
  alle,
  maxLaenge = MAX_EINTRAGSLAENGE,
  onDazu,
}: {
  titel?: string
  alle: readonly string[]
  maxLaenge?: number
  onDazu: (text: string) => void
}) {
  const [text, setText] = useState('')
  const [doppelt, setDoppelt] = useState(false)
  const id = useId()

  const eintragen = () => {
    const fehler = pruefeEintrag(text, alle)
    setDoppelt(fehler === 'doppelt')
    if (fehler) return
    onDazu(text)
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
      <label htmlFor={id}>{titel}</label>
      <div className="namenfeld-zeile">
        <input
          id={id}
          value={text}
          maxLength={maxLaenge}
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
        {doppelt && 'Das gibt es schon.'}
      </p>
    </form>
  )
}
