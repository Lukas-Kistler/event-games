import type { Rang } from '../logik/rangliste'
import { Striche } from './Striche'

export function Rangliste({ raenge }: { raenge: readonly Rang[] }) {
  return (
    <ol className="rangliste">
      {raenge.map(({ spieler, punkte, platz }) => (
        <li key={spieler.id} className={spieler.pausiert ? 'pausiert' : undefined}>
          <span className="rang-name">
            {punkte > 0 && <span className="nur-vorlesen">Platz {platz}: </span>}
            {spieler.name}
            {spieler.pausiert && <small>macht Pause</small>}
          </span>
          <Striche anzahl={punkte} />
          <span className="rang-punkte">
            {punkte}
            <span className="nur-vorlesen"> Punkte</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
