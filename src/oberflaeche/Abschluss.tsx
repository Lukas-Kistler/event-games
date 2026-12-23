import { useEffect } from 'react'
import type { Dispatch } from 'react'
import { rangliste, sieger } from '../logik/rangliste'
import { gewertete, punkteDesAbends } from '../logik/runden'
import type { Abend } from '../logik/typen'
import type { Aktion } from '../logik/zustand'
import { EventBild } from '../stil/EventBild'
import { GespielteRunden } from './GespielteRunden'
import { Rangliste } from './Rangliste'
import { gewinnt } from './rundenText'

export function Abschluss({ abend, tu }: { abend: Abend; tu: Dispatch<Aktion> }) {
  const raenge = rangliste(abend.spieler, punkteDesAbends(abend))
  const vorn = sieger(raenge).map((s) => s.id)
  const titel = vorn.length === 0 ? 'Feierabend!' : `${gewinnt(vorn, abend.spieler)}!`

  useEffect(() => {
    scrollTo(0, 0)
  }, [])

  return (
    <main className="schirm abschluss">
      <EventBild typ={abend.event.typ} />
      <h1>{titel}</h1>
      <Rangliste raenge={raenge} />
      <GespielteRunden
        titel="Das war euer Abend"
        runden={gewertete(abend)}
        spieler={abend.spieler}
      />
      <div className="fuss">
        <button className="knopf haupt" onClick={() => tu({ art: 'neuerAbend' })}>
          Neuen Abend starten
        </button>
        <p className="leise">Damit ist dieser Abend weg. Eure Namen bleiben.</p>
        <button className="knopf text" onClick={() => tu({ art: 'weiterspielen' })}>
          Doch weiterspielen
        </button>
      </div>
    </main>
  )
}
