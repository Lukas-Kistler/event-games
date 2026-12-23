import { LIMITS } from '../logik/zeit'
import { Auswahl } from './Auswahl'

const OPTIONEN = [
  ...LIMITS.map((l) => ({ wert: l, titel: `${l} Min.` })),
  { wert: 0, titel: 'Ohne' },
]

/** Zeitlimit in Minuten, 0 heißt ohne */
export function ZeitWahl({ limit, onWahl }: { limit: number; onWahl: (limit: number) => void }) {
  return (
    <Auswahl titel="So lange habt ihr Zeit" wert={limit} optionen={OPTIONEN} onWahl={onWahl} />
  )
}
