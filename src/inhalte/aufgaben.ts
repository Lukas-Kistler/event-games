/*
 * Real-Life-Aufgaben: „alle“ passt überall, der Rest nur zum jeweiligen Event.
 * Harmlose bringen 1 Punkt, freche 2, derbe 3. Höchstens 90 Zeichen.
 * Auch bei „derb“ gilt: keine Witze über Aussehen, Herkunft, Religion, Behinderung
 * oder sexuelle Orientierung, niemanden heimlich filmen, anfassen oder bedrängen,
 * kein Trinkzwang, nichts Gefährliches oder Verbotenes.
 */
import type { EventTyp } from '../logik/typen'
import type { NachDerbheit } from './themen'

export const AUFGABEN: Record<'alle' | EventTyp, NachDerbheit<string>> = {
  alle: {
    harmlos: [
      'Finde jemanden, der im selben Monat Geburtstag hat wie du',
      'Bring jemanden außerhalb der Gruppe zum Lachen',
      'Finde heraus, welches Haustier eine fremde Person hat',
      'Mach drei Leuten ein ehrliches Kompliment',
      'Lerne die Vornamen von zwei neuen Leuten',
      'Finde jemanden, der dieselbe Schuhgröße hat wie du',
      'Lass dir einen Film empfehlen, den du nicht kennst',
      'Finde jemanden, der ein Instrument spielt',
      'Bekomme von jemandem einen Kochtipp',
      'Frag jemanden nach dem besten Urlaub und hör wirklich zu',
    ],
    frech: [
      'Klatsch mit jemandem ab, den du nicht kennst',
      'Überzeuge jemanden, dass du beruflich Rutschen testest',
      'Führe ein Gespräch, in dem du dreimal „Exakt!“ sagst',
      'Bring zwei Fremde dazu, miteinander zu reden',
      'Lass dir von jemandem einen Zaubertrick oder ein Talent zeigen',
      'Frag jemanden nach dem Weg zu einem Ort, an dem du schon bist',
      'Bring jemanden dazu, dir einen Witz zu erzählen',
      'Stimm ein Lied an, bis eine fremde Person mitsingt',
      'Tausche einen Gegenstand gegen etwas anderes und gib ihn später zurück',
      'Lass dich von jemandem in einer Sportart beraten, die es nicht gibt',
    ],
    derb: [
      'Erzähl jemandem die peinlichste Geschichte, die dir je passiert ist',
      'Bekomme von einer fremden Person ihre schlimmste Date-Story',
      'Halte vor mindestens fünf Leuten eine spontane Rede',
      'Bring jemanden dazu, mit dir eine Minute albern zu tanzen',
      'Frag jemanden völlig ernst nach Tipps gegen Blähungen',
      'Finde heraus, was jemand Fremdes heimlich googelt',
      'Lass dich in ein Gespräch einladen, das dich nichts angeht',
      'Gib jemandem einen Korb, der dich gar nicht gefragt hat',
    ],
  },
  geburtstag: {
    harmlos: [
      'Finde heraus, wer das Geburtstagskind am längsten kennt',
      'Sammle drei Glückwünsche von verschiedenen Leuten ein',
      'Finde die beste Kindheitsgeschichte über das Geburtstagskind',
    ],
    frech: [
      'Stimm „Happy Birthday“ an, bis mindestens drei mitsingen',
      'Überrede jemanden zu einer kleinen Rede',
    ],
    derb: [
      'Finde die peinlichste Geschichte über das Geburtstagskind heraus',
    ],
  },
  hochzeit: {
    harmlos: [
      'Finde heraus, wie sich das Paar kennengelernt hat',
      'Sammle von zwei Gästen einen Ehe-Tipp ein',
      'Finde den Gast mit der weitesten Anreise',
    ],
    frech: [
      'Hol jemanden auf die Tanzfläche, der eigentlich nicht tanzt',
      'Finde heraus, wer im Saal als Nächstes heiraten will',
    ],
    derb: [
      'Finde die peinlichste Geschichte über das Paar heraus',
    ],
  },
  barhopping: {
    harmlos: [
      'Frag an der Bar nach dem besten Getränk ohne Alkohol',
      'Finde heraus, wie lange es diese Bar schon gibt',
      'Lass dir von Fremden die nächste Bar empfehlen',
    ],
    frech: [
      'Bring einen fremden Tisch dazu, mit euch anzustoßen',
      'Gib dich zehn Minuten lang als Barkritiker aus',
    ],
    derb: [
      'Hol dir von jemandem den schlechtesten Anmachspruch aller Zeiten',
    ],
  },
  freunde: {
    harmlos: [
      'Finde etwas heraus, das du über die Person neben dir noch nicht wusstest',
      'Mach für alle einen Snack aus dem, was da ist',
      'Finde ein Foto von euch, das mindestens drei Jahre alt ist',
    ],
    frech: [
      'Schick einem gemeinsamen Freund ein Ständchen',
      'Bring jemanden dazu, eine Wette gegen dich einzugehen',
    ],
    derb: [
      'Erzähl etwas, das hier wirklich noch keiner von dir weiß',
    ],
  },
  firma: {
    harmlos: [
      'Finde heraus, wer am längsten in der Firma ist',
      'Lerne jemanden aus einer anderen Abteilung kennen',
      'Finde heraus, was jemand vor diesem Job gemacht hat',
    ],
    frech: [
      'Bring jemanden dazu, „Synergie“ zu sagen',
      'Verwickle jemanden aus der Chefetage in ein Gespräch über Käse',
    ],
    derb: [
      'Finde den besten Büroklatsch heraus, ohne Namen weiterzuerzählen',
    ],
  },
  silvester: {
    harmlos: [
      'Sammle von drei Leuten einen Vorsatz fürs neue Jahr ein',
      'Finde heraus, was der schönste Moment von jemandem in diesem Jahr war',
      'Wünsch zwei Fremden einen guten Rutsch',
    ],
    frech: [
      'Starte einen Countdown, obwohl noch gar nicht Mitternacht ist',
      'Bring jemanden dazu, dir die Zukunft vorherzusagen',
    ],
    derb: [
      'Finde den Vorsatz heraus, den jemand am peinlichsten gebrochen hat',
    ],
  },
}
