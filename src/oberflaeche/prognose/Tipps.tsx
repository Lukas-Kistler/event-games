import { abstand, treffer } from '../../logik/prognose'
import type { PrognoseRunde, Spieler, Tipp } from '../../logik/typen'
import { dauerText, nameVon, tippText } from '../rundenText'

/** Wer was getippt hat, nach der Auflösung mit Abstand */
export function Tipps({
  runde,
  spieler,
}: {
  runde: PrognoseRunde
  spieler: readonly Spieler[]
}) {
  const { ergebnis } = runde
  const richtig = ergebnis === null ? [] : treffer(runde)
  // Uhrzeiten der Reihe nach, „passiert nicht“ ans Ende
  const wann = (t: Tipp) => (typeof t === 'number' ? t : Infinity)
  const sortiert = [...runde.tipps].sort((a, b) =>
    wann(a.tipp) === wann(b.tipp) ? 0 : wann(a.tipp) - wann(b.tipp),
  )
  return (
    <ul className="tipps">
      {sortiert.map(({ spielerId, tipp }) => (
        <li key={spielerId} className={richtig.includes(spielerId) ? 'richtig' : undefined}>
          <span className="rang-name">{nameVon(spielerId, spieler)}</span>
          <span>
            <strong>{tippText(tipp, runde.typ)}</strong>
            {typeof tipp === 'number' && typeof ergebnis === 'number' && (
              <small>
                {abstand(tipp, ergebnis) === 0
                  ? 'auf die Minute'
                  : `${dauerText(abstand(tipp, ergebnis))} daneben`}
              </small>
            )}
          </span>
        </li>
      ))}
    </ul>
  )
}
