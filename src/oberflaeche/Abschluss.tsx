import { useEffect } from 'react'
import type { Dispatch } from 'react'
import { rangliste, sieger } from '../logik/rangliste'
import type { Abend } from '../logik/typen'
import type { Aktion } from '../logik/zustand'
import { Deckel } from './Deckel'
import { Rangliste } from './Rangliste'

const liste = new Intl.ListFormat('de', { type: 'conjunction' })

export function Abschluss({ abend, tu }: { abend: Abend; tu: Dispatch<Aktion> }) {
  const raenge = rangliste(abend)
  const vorn = sieger(raenge).map((s) => s.name)
  const titel =
    vorn.length === 0
      ? 'Feierabend!'
      : `${liste.format(vorn)} ${vorn.length === 1 ? 'gewinnt' : 'gewinnen'}!`

  useEffect(() => {
    scrollTo(0, 0)
  }, [])

  return (
    <main className="schirm abschluss">
      <Deckel typ={abend.event.typ} />
      <h1>{titel}</h1>
      <Rangliste raenge={raenge} />
      <div className="fuss">
        <button className="knopf haupt" onClick={() => tu({ art: 'neuerAbend' })}>
          Neuen Abend starten
        </button>
        <p className="leise">Damit verschwindet diese Rangliste. Eure Namen bleiben.</p>
        <button className="knopf text" onClick={() => tu({ art: 'weiterspielen' })}>
          Doch weiterspielen
        </button>
      </div>
    </main>
  )
}
