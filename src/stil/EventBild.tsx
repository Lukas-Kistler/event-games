import { useId } from 'react'
import type { ReactNode } from 'react'
import { EVENTS } from '../inhalte/texte'
import type { EventTyp } from '../logik/typen'

/** Motive in einem Feld von 160 × 160; die Mitte gehört dem Bild, der Rand der Schrift. */
const MOTIVE: Record<EventTyp, ReactNode> = {
  geburtstag: (
    <>
      <path d="M48 116v-22q0-8 8-8h48q8 0 8 8v22z" fill="currentColor" />
      <path
        d="M48 97q8 9 16 0t16 0 16 0 16 0"
        fill="none"
        stroke="var(--bild-grund)"
        strokeWidth="5"
      />
      <path d="M62 84V68M80 84V64M98 84V68" stroke="currentColor" strokeWidth="6" />
      <path
        d="M62 61q-5-5 0-11 5 6 0 11M80 57q-5-5 0-11 5 6 0 11M98 61q-5-5 0-11 5 6 0 11"
        fill="var(--bild-akzent)"
        stroke="var(--bild-akzent)"
        strokeWidth="2"
      />
      <path d="M40 119h80" stroke="currentColor" strokeWidth="6" />
    </>
  ),
  barhopping: (
    <>
      <path d="M96 72h11q9 0 9 9v16q0 9-9 9H96" fill="none" stroke="currentColor" strokeWidth="7" />
      <path d="M54 66h42v48q0 6-6 6H60q-6 0-6-6z" fill="currentColor" />
      <path d="M66 80v26M75 80v26M84 80v26" stroke="var(--bild-grund)" strokeWidth="4" />
      <path
        d="M50 68q-4-14 9-14 3-9 14-7 10-6 17 3 12 0 10 12 0 6-6 6z"
        fill="var(--bild-akzent)"
      />
    </>
  ),
  firma: (
    <>
      <path d="M69 48h22l-5 15H74z" fill="currentColor" />
      <path d="M74 66h12l10 40-16 17-16-17z" fill="currentColor" />
      <path d="M71 82l19 9M67 97l25 12" stroke="var(--bild-akzent)" strokeWidth="5" />
    </>
  ),
  silvester: (
    <>
      <circle cx="80" cy="85" r="33" fill="currentColor" />
      <path
        d="M80 58v5M80 107v5M53 85h5M102 85h5"
        stroke="var(--bild-grund)"
        strokeWidth="4"
      />
      <path d="M80 86V67M80 86l-6-14" stroke="var(--bild-grund)" strokeWidth="6" />
      <circle cx="80" cy="86" r="4.5" fill="var(--bild-akzent)" />
    </>
  ),
}

/** Das Bild zu einem Event, im jetzigen Stil ein Bierdeckel. */
export function EventBild({ typ, beschriftet = true }: { typ: EventTyp; beschriftet?: boolean }) {
  const bogen = useId()
  return (
    <svg className={`eventbild eventbild-${typ}`} viewBox="0 0 160 160" aria-hidden="true">
      <circle cx="80" cy="80" r="79" fill="var(--bild-grund)" />
      <circle cx="80" cy="80" r="73" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <g
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={beschriftet ? undefined : 'translate(80 80) scale(1.25) translate(-80 -85)'}
      >
        {MOTIVE[typ]}
      </g>
      {beschriftet && (
        <>
          <path id={bogen} d="M25 80a55 55 0 0 1 110 0" fill="none" />
          <text className="eventbild-schrift" textAnchor="middle" fill="currentColor">
            <textPath href={`#${bogen}`} startOffset="50%">
              {EVENTS[typ]}
            </textPath>
          </text>
        </>
      )}
    </svg>
  )
}
