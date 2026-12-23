import { useId, useState } from 'react'
import type { Dispatch } from 'react'
import { STUFEN } from '../../inhalte/texte'
import { MAX_EINTRAGSLAENGE, pruefeEintrag } from '../../logik/eintrag'
import { aktive } from '../../logik/spieler'
import type { Derbheit, Spieler, Stufe, WoerterEntwurf, Wort } from '../../logik/typen'
import { LIMITS, MAX_WOERTER, kannWoerterStarten } from '../../logik/woerter'
import type { Aktion } from '../../logik/zustand'
import { Auswahl } from '../Auswahl'
import { Blatt } from '../Blatt'
import { EinsatzFeld } from '../EinsatzFeld'
import { Schirm } from '../Schirm'
import { Kreuz } from '../Symbole'
import { neueId, neueSaat } from '../umgebung'

const STUFEN_WAHL = (Object.keys(STUFEN) as Stufe[]).map((wert) => ({ wert, titel: STUFEN[wert] }))

function EigenesWort({
  woerter,
  spieler,
  tu,
  onZu,
}: {
  woerter: readonly Wort[]
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  onZu: () => void
}) {
  const id = useId()
  const [text, setText] = useState('')
  const [stufe, setStufe] = useState<Stufe>('mittel')
  const [von, setVon] = useState<string | null>(null)
  const [drin, setDrin] = useState(false)
  const fehler = pruefeEintrag(text, woerter.map((w) => w.text))

  return (
    <Blatt titel="Eigenes Wort" onZu={onZu}>
      <form
        className="spalte"
        onSubmit={(e) => {
          e.preventDefault()
          if (fehler || von === null) return
          tu({ art: 'wortDazu', wort: { text, stufe, von } })
          setText('')
          setDrin(true)
        }}
      >
        <div className="namenfeld">
          <label htmlFor={id}>Wort</label>
          <div className="namenfeld-zeile">
            <input
              id={id}
              value={text}
              maxLength={MAX_EINTRAGSLAENGE}
              autoComplete="off"
              enterKeyHint="done"
              onChange={(e) => {
                setText(e.target.value)
                setDrin(false)
              }}
            />
          </div>
          <p className="meldung" role="status">
            {fehler === 'doppelt' && 'Das Wort gibt es schon.'}
            {drin && <span className="leise">Ist im Topf. Noch eins?</span>}
          </p>
        </div>
        <Auswahl titel="Wie schwer?" wert={stufe} optionen={STUFEN_WAHL} onWahl={setStufe} />
        <Auswahl
          titel="Wer trägt es ein? Diese Person bekommt es möglichst nicht."
          wert={von}
          optionen={spieler.map((s) => ({ wert: s.id, titel: s.name }))}
          onWahl={setVon}
          frei
        />
        <button className="knopf haupt" disabled={fehler !== null || von === null}>
          In den Topf
        </button>
      </form>
      <form method="dialog">
        <button className="knopf text">Fertig</button>
      </form>
    </Blatt>
  )
}

function WortZeile({
  wort,
  alle,
  tu,
}: {
  wort: Wort
  alle: readonly Wort[]
  tu: Dispatch<Aktion>
}) {
  const [neu, setNeu] = useState(wort.text)
  const andere = alle.filter((w) => w !== wort).map((w) => w.text)
  return (
    <li>
      <input
        aria-label={`Wort „${wort.text}“ ändern`}
        value={neu}
        maxLength={MAX_EINTRAGSLAENGE}
        autoComplete="off"
        enterKeyHint="done"
        onChange={(e) => setNeu(e.target.value)}
        onBlur={() => {
          if (pruefeEintrag(neu, andere)) setNeu(wort.text)
          else tu({ art: 'wortGeaendert', alt: wort.text, neu: { ...wort, text: neu } })
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
      />
      <select
        aria-label={`Wie schwer ist „${wort.text}“?`}
        value={wort.stufe}
        onChange={(e) =>
          tu({
            art: 'wortGeaendert',
            alt: wort.text,
            neu: { ...wort, stufe: e.target.value as Stufe },
          })
        }
      >
        {STUFEN_WAHL.map((s) => (
          <option key={s.wert} value={s.wert}>
            {s.titel}
          </option>
        ))}
      </select>
      <button
        className="knopf bild"
        aria-label={`„${wort.text}“ löschen`}
        onClick={() => tu({ art: 'wortWeg', text: wort.text })}
      >
        <Kreuz />
      </button>
    </li>
  )
}

export function WoerterVorbereiten({
  entwurf,
  spieler,
  derbheit,
  tu,
  zurueck,
}: {
  entwurf: WoerterEntwurf
  spieler: readonly Spieler[]
  derbheit: Derbheit
  tu: Dispatch<Aktion>
  zurueck: () => void
}) {
  const { pruefung, limit, woerter, einsatz } = entwurf
  const [blatt, setBlatt] = useState<'eigenes' | 'alle' | null>(null)
  const dabei = aktive(spieler)
  const bereit = kannWoerterStarten(entwurf, [...spieler])
  const eigene = woerter.filter((w) => w.von !== null).length

  return (
    <Schirm titel="Wörter einbauen" onZurueck={zurueck}>
      <p>
        Bring dein geheimes Wort in ein Gespräch mit jemandem, der nicht mitspielt. Ohne dass es
        auffällt.
      </p>
      <div>
        <Auswahl
          titel="Wer prüft?"
          wert={pruefung}
          optionen={[
            { wert: 'vertrauen', titel: 'Wir vertrauen uns' },
            { wert: 'mitspieler', titel: 'Ein Zeuge' },
          ]}
          onWahl={(p) => tu({ art: 'entwurfGeaendert', neu: { pruefung: p } })}
        />
        <p className="feldhilfe">
          {pruefung === 'vertrauen'
            ? 'Jeder sagt selbst, ob es geklappt hat.'
            : 'Die App lost jedem einen Zeugen aus. Nur der kennt das Wort und bestätigt es.'}
        </p>
      </div>
      <Auswahl
        titel="So lange habt ihr Zeit"
        wert={limit}
        optionen={[...LIMITS.map((l) => ({ wert: l, titel: `${l} Min.` })), { wert: 0, titel: 'Ohne' }]}
        onWahl={(l) => tu({ art: 'entwurfGeaendert', neu: { limit: l } })}
      />
      <EinsatzFeld
        wert={einsatz}
        derbheit={derbheit}
        onAendern={(text) => tu({ art: 'entwurfGeaendert', neu: { einsatz: text } })}
      />
      <section>
        <h2>
          {woerter.length} {woerter.length === 1 ? 'Wort' : 'Wörter'} im Topf
        </h2>
        <p className="leise">
          {eigene === 0
            ? 'Leichte, mittlere und schwere. Wer nachschaut, kennt sie natürlich.'
            : `Davon ${eigene} von euch, die kommen zuerst dran.`}
        </p>
        <div className="knopfzeile">
          {woerter.length < MAX_WOERTER && (
            <button className="knopf text" onClick={() => setBlatt('eigenes')}>
              Eigenes Wort
            </button>
          )}
          <button className="knopf text" onClick={() => setBlatt('alle')}>
            Wörter ändern
          </button>
        </div>
      </section>

      <div className="fuss klebt">
        {!bereit && <p>Ihr braucht mindestens {dabei.length} Wörter.</p>}
        <button
          className="knopf haupt"
          disabled={!bereit}
          onClick={() =>
            tu({ art: 'rundeStarten', id: neueId(), saat: neueSaat(), jetzt: Date.now() })
          }
        >
          Wörter verteilen
        </button>
      </div>

      {blatt === 'eigenes' && (
        <EigenesWort woerter={woerter} spieler={dabei} tu={tu} onZu={() => setBlatt(null)} />
      )}
      {blatt === 'alle' && (
        <Blatt titel="Wörter im Topf" onZu={() => setBlatt(null)}>
          <ul className="eintraege">
            {woerter.map((w) => (
              <WortZeile key={w.text} wort={w} alle={woerter} tu={tu} />
            ))}
          </ul>
          <form method="dialog">
            <button className="knopf haupt">Fertig</button>
          </form>
        </Blatt>
      )}
    </Schirm>
  )
}
