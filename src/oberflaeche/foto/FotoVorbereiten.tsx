import type { Dispatch } from 'react'
import { FOTO_FELDER, MAX_FOTO_EINTRAEGE } from '../../logik/foto'
import { pruefeEintrag, saeubereEintrag } from '../../logik/eintrag'
import type { Derbheit, FotoEntwurf } from '../../logik/typen'
import { ausSaat, mische } from '../../logik/zufall'
import type { Vorschlag } from '../../logik/zufall'
import type { Aktion } from '../../logik/zustand'
import { EigenerEintrag, EintragZeile } from '../Eintraege'
import { EinsatzFeld } from '../EinsatzFeld'
import { Schirm } from '../Schirm'
import { ZeitWahl } from '../ZeitWahl'
import { neueId, neueSaat } from '../umgebung'

export function FotoVorbereiten({
  entwurf,
  derbheit,
  vorrat,
  tu,
  zurueck,
}: {
  entwurf: FotoEntwurf
  derbheit: Derbheit
  vorrat: readonly Vorschlag[]
  tu: Dispatch<Aktion>
  zurueck: () => void
}) {
  const { eintraege, limit, einsatz } = entwurf
  const n = eintraege.length
  const aendere = (neu: Partial<Omit<FotoEntwurf, 'art'>>) => tu({ art: 'entwurfGeaendert', neu })
  const frei = vorrat.filter((v) => pruefeEintrag(v.text, eintraege) === null)
  const ersetze = (alt: string, neu: string) =>
    aendere({ eintraege: eintraege.map((e) => (e === alt ? neu : e)) })

  return (
    <Schirm titel="Foto-Bingo" onZurueck={zurueck}>
      <p>
        Findet die Dinge und fotografiert sie. Jeder Fund bringt 1 Punkt, eine volle Reihe 2 extra.
      </p>
      <ZeitWahl limit={limit} onWahl={(l) => aendere({ limit: l })} />
      <EinsatzFeld wert={einsatz} derbheit={derbheit} onAendern={(e) => aendere({ einsatz: e })} />
      <section>
        <h2>{n} Dinge</h2>
        {n < MAX_FOTO_EINTRAEGE && (
          <EigenerEintrag
            titel="Eigenes Ding"
            alle={eintraege}
            onDazu={(text) => aendere({ eintraege: [saeubereEintrag(text), ...eintraege] })}
          />
        )}
        <ul className="eintraege">
          {eintraege.map((text) => (
            <EintragZeile
              key={text}
              text={text}
              alle={eintraege}
              onAendern={(neu) => ersetze(text, saeubereEintrag(neu))}
              onWuerfeln={
                frei.length > 0
                  ? () => ersetze(text, mische(frei, ausSaat(neueSaat()))[0]!.text)
                  : undefined
              }
              onWeg={() => aendere({ eintraege: eintraege.filter((e) => e !== text) })}
            />
          ))}
        </ul>
        <p className="feldhilfe">
          Fotografiert nur Dinge, keine fremden Leute. Die Fotos bleiben auf diesem Handy und
          verschwinden mit dem Abend.
        </p>
      </section>
      <div className="fuss klebt">
        {n < FOTO_FELDER && <p>Ihr braucht mindestens {FOTO_FELDER} Dinge.</p>}
        <button
          className="knopf haupt"
          disabled={n < FOTO_FELDER}
          onClick={() =>
            tu({ art: 'rundeStarten', id: neueId(), saat: neueSaat(), jetzt: Date.now() })
          }
        >
          Karte aufdecken
        </button>
      </div>
    </Schirm>
  )
}
