import { useRef, useState } from 'react'
import type { Dispatch } from 'react'
import {
  bingoPunkte,
  bingoStand,
  gewinner,
  volleLinien,
} from '../../logik/bingo'
import type { BingoKarte, BingoRunde, Spieler } from '../../logik/typen'
import { alsUhrzeit } from '../../logik/zeit'
import type { Aktion } from '../../logik/zustand'
import { Blatt } from '../Blatt'
import { RundenErgebnis } from '../RundenErgebnis'
import { Schirm } from '../Schirm'
import { gewinnt, linienText } from '../rundenText'
import { useJetzt, vibriere } from '../umgebung'

function Karte({
  karte,
  titel,
  markiert,
  onTipp,
}: {
  karte: BingoKarte
  titel: string
  markiert: ReadonlySet<string>
  onTipp: (eintrag: string) => void
}) {
  const inLinie = new Set(volleLinien(karte.felder, markiert).flat())
  return (
    <section className="bingokarte" aria-label={titel}>
      {karte.felder.map((eintrag, i) => (
        <button
          key={eintrag}
          className={inLinie.has(i) ? 'in-linie' : undefined}
          aria-pressed={markiert.has(eintrag)}
          onClick={() => onTipp(eintrag)}
        >
          {eintrag}
        </button>
      ))}
    </section>
  )
}

export function BingoSpiel({
  runde,
  spieler,
  tu,
  zurueck,
  onNochmal,
  onLoeschen,
}: {
  runde: BingoRunde
  spieler: readonly Spieler[]
  tu: Dispatch<Aktion>
  zurueck: () => void
  onNochmal: () => void
  onLoeschen: () => void
}) {
  const jetzt = useJetzt()
  const [vorn, setVorn] = useState(0)
  const [zuletzt, setZuletzt] = useState<string | null>(null)
  const [zeigtAlle, setZeigtAlle] = useState(false)
  const karten = useRef<HTMLDivElement>(null)

  const markiert = new Set(runde.markiert.map((m) => m.eintrag))
  const stand = bingoStand(runde, Math.max(jetzt, runde.beendet ?? 0))
  const ergebnis =
    stand === 'geschafft'
      ? runde.ziel
        ? 'Gemeinsam geschafft'
        : gewinnt(gewinner(runde), spieler)
      : runde.ziel
        ? 'Nicht geschafft'
        : 'Kein Bingo'

  if (runde.beendet !== null) {
    return (
      <RundenErgebnis
        titel={`${ergebnis}!`}
        runde={runde}
        punkte={bingoPunkte(runde)}
        spieler={spieler}
        tu={tu}
        zurueck={zurueck}
        onNochmal={onNochmal}
        onLoeschen={onLoeschen}
      />
    )
  }

  const tippe = (eintrag: string) => {
    vibriere()
    setZuletzt(eintrag)
    tu({ art: 'bingoGetippt', id: runde.id, eintrag, jetzt: Date.now() })
  }
  const beenden = () => tu({ art: 'rundeBeenden', id: runde.id, jetzt: Date.now() })
  const weiter = () => tu({ art: 'bingoWeiter', id: runde.id })
  const name = (id: string | null) => spieler.find((s) => s.id === id)?.name ?? ''
  const letzter = runde.markiert.at(-1)?.eintrag

  return (
    <Schirm titel="Moment-Bingo" zurueck="Zum Abend" onZurueck={zurueck} eng>
      {runde.ziel ? (
        <p className="spielstand">
          <strong>{linienText(runde)}</strong> Zeit bis {alsUhrzeit(runde.ziel.ende)}
        </p>
      ) : (
        <nav className="namensleiste" aria-label="Karten">
          {runde.karten.map((k, i) => (
            <button
              key={k.spielerId}
              aria-current={i === vorn}
              onClick={(e) => {
                const leiste = karten.current!
                leiste.scrollTo({ left: i * leiste.clientWidth })
                e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' })
              }}
            >
              {name(k.spielerId)}
            </button>
          ))}
        </nav>
      )}

      <div
        ref={karten}
        className="karten"
        onScroll={(e) => {
          const { scrollLeft, clientWidth } = e.currentTarget
          setVorn(Math.round(scrollLeft / clientWidth))
        }}
      >
        {runde.karten.map((k) => (
          <Karte
            key={k.spielerId ?? 'alle'}
            karte={k}
            titel={k.spielerId ? `Karte von ${name(k.spielerId)}` : 'Gemeinsame Karte'}
            markiert={markiert}
            onTipp={tippe}
          />
        ))}
      </div>

      <div className="zuletzt" role="status">
        {zuletzt && (
          <>
            <span>
              {markiert.has(zuletzt) ? 'Abgehakt' : 'Wieder offen'}: {zuletzt}
            </span>
            <button className="knopf text" onClick={() => tippe(zuletzt)}>
              Rückgängig
            </button>
          </>
        )}
      </div>

      <div className="fuss">
        {stand !== 'offen' && runde.weiter && <p>{ergebnis}. Ihr spielt weiter.</p>}
        <button className="knopf zweit" onClick={() => setZeigtAlle(true)}>
          Alle {runde.eintraege.length} Einträge
        </button>
        <button className="knopf text" onClick={beenden}>
          Runde beenden
        </button>
      </div>

      {zeigtAlle && (
        <Blatt titel="Was ist passiert?" onZu={() => setZeigtAlle(false)}>
          <ul className="abhakliste">
            {runde.eintraege.map((eintrag) => (
              <li key={eintrag}>
                <button aria-pressed={markiert.has(eintrag)} onClick={() => tippe(eintrag)}>
                  {eintrag}
                </button>
              </li>
            ))}
          </ul>
          <form method="dialog">
            <button className="knopf haupt">Fertig</button>
          </form>
        </Blatt>
      )}

      {stand !== 'offen' && !runde.weiter && !zeigtAlle && (
        <Blatt titel={stand === 'verpasst' ? 'Die Zeit ist um' : 'Bingo!'} onZu={weiter}>
          <p className="gross">{ergebnis}!</p>
          {runde.einsatz && <p>Einsatz: {runde.einsatz}</p>}
          <button className="knopf haupt" onClick={beenden}>
            Runde beenden
          </button>
          <div className="knopfzeile">
            <button className="knopf text" onClick={weiter}>
              Weiterspielen
            </button>
            {stand === 'geschafft' && letzter && (
              <button className="knopf text" onClick={() => tippe(letzter)}>
                Rückgängig
              </button>
            )}
          </div>
        </Blatt>
      )}
    </Schirm>
  )
}
