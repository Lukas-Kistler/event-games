/*
 * Fragen für die Live-Prognosen.
 *
 * Fragen mit „Wann“ am Anfang werden mit einer Uhrzeit getippt, alle anderen mit
 * Ja oder Nein. Am Ende muss klar sein, ob es passiert ist. Höchstens 80 Zeichen.
 * Auch bei „derb“ gilt: keine Witze über Aussehen, Herkunft, Religion, Behinderung
 * oder sexuelle Orientierung, niemanden bedrängen, kein Trinkzwang, nichts Verbotenes.
 */
import type { NachThema } from './themen'

export const PROGNOSEN: NachThema<string> = {
  geburtstag: {
    harmlos: [
      'Wann wird der Kuchen angeschnitten?',
      'Wann singt jemand laut mit?',
      'Wann geht der erste Gast nach Hause?',
      'Wann wird das erste Gruppenfoto gemacht?',
      'Wann fällt das erste Glas um?',
      'Wann hält jemand eine Rede?',
      'Wann tanzt die erste Person?',
      'Hält heute noch jemand eine Rede?',
      'Kommt noch jemand, mit dem keiner gerechnet hat?',
      'Bleibt am Ende Kuchen übrig?',
      'Wird heute noch ein Spiel gespielt?',
      'Packt das Geburtstagskind vor allen ein Geschenk aus?',
      'Beschwert sich heute noch jemand über die Musik?',
      'Singen alle noch einmal „Happy Birthday“?',
    ],
    frech: [
      'Wann erzählt jemand dieselbe Geschichte zum zweiten Mal?',
      'Wann schaut jemand heimlich auf die Uhr und gähnt?',
      'Verschwindet heute jemand, ohne tschüss zu sagen?',
      'Wird heute ein Geschenk als Fehlkauf enttarnt?',
      'Schläft heute noch jemand auf dem Sofa ein?',
    ],
    derb: [
      'Wann fällt zum ersten Mal der Name einer oder eines Ex?',
      'Knutschen heute zwei, die nicht zusammen gekommen sind?',
      'Gibt es heute noch Streit um etwas völlig Unwichtiges?',
    ],
  },
  'geburtstag:18-25': {
    harmlos: [
      'Wann läuft ein Song, den alle Wort für Wort können?',
      'Wann sagt jemand: „Ich muss morgen früh raus“?',
      'Klingeln heute noch die Nachbarn?',
      'Wird heute noch Essen bestellt?',
    ],
    frech: ['Schreibt heute noch jemand dem eigenen Schwarm?', 'Wann übernimmt jemand ungefragt die Playlist?'],
    derb: ['Schreibt heute noch jemand der oder dem Ex?'],
  },
  'geburtstag:26-45': {
    harmlos: [
      'Wann geht es zum ersten Mal um Miete oder Hauskauf?',
      'Wann zeigt jemand Fotos vom eigenen Kind oder Haustier?',
      'Klagt heute noch jemand über Rücken oder Knie?',
      'Ruft heute noch ein Babysitter an?',
    ],
    frech: ['Wann sagt jemand: „Früher haben wir da erst angefangen“?', 'Gehen heute alle vor Mitternacht nach Hause?'],
    derb: ['Packt heute noch jemand eine peinliche Bettgeschichte aus?'],
  },
  'geburtstag:46+': {
    harmlos: [
      'Wann läuft der erste Schlager?',
      'Wann holt jemand die Lesebrille raus?',
      'Wird heute noch ein altes Foto herumgezeigt?',
      'Trägt heute noch jemand ein selbst geschriebenes Gedicht vor?',
    ],
    frech: ['Wann vergleichen zwei ihre Wehwehchen?', 'Tanzt heute noch jemand Discofox?'],
    derb: ['Erzählt heute noch jemand einen Witz, für den sich alle schämen?'],
  },
  barhopping: {
    harmlos: [
      'Wann wechseln wir in die nächste Bar?',
      'Wann holt sich jemand etwas zu essen?',
      'Wann treffen wir zufällig jemanden, den wir kennen?',
      'Wann singt jemand in der Bar laut mit?',
      'Wann geht die erste Person nach Hause?',
      'Wann will zum ersten Mal jemand ein Foto von uns machen?',
      'Wann bestellt jemand ein Wasser?',
      'Schaffen wir heute noch zwei weitere Bars?',
      'Müssen wir heute noch vor einer Bar anstehen?',
      'Gibt es heute noch einen Mitternachtssnack?',
      'Spricht uns heute noch eine fremde Gruppe an?',
      'Verlieren wir heute noch jemanden aus der Gruppe?',
      'Finden wir in der nächsten Bar sofort einen Tisch?',
      'Läuft heute noch ein Song, den alle mitsingen?',
    ],
    frech: [
      'Wann sagt jemand: „Nur noch eins, dann gehen wir“?',
      'Wann wird zum ersten Mal über die Rechnung diskutiert?',
      'Bekommt heute noch jemand eine Telefonnummer?',
      'Vergisst heute jemand Jacke, Schirm oder Karte in einer Bar?',
      'Zeigt uns heute noch jemand Fremdes Urlaubsfotos?',
    ],
    derb: [
      'Wann bekommt heute jemand den ersten Korb?',
      'Fliegt heute noch jemand Fremdes aus einer Bar?',
      'Wann erzählt uns jemand Fremdes viel zu viel aus dem Liebesleben?',
    ],
  },
  firma: {
    harmlos: [
      'Wann ist der Kaffee alle?',
      'Wann sagt jemand: „Das machen wir im neuen Jahr“?',
      'Wann geht die erste Person nach Hause?',
      'Wann klingelt das erste Handy laut?',
      'Wann macht jemand einen Witz über den Drucker?',
      'Wann redet jemand übers Wetter?',
      'Wann fällt das Wort „eigentlich“ in einer Ansage?',
      'Bringt heute noch jemand Kekse oder Kuchen mit?',
      'Sagt heute noch jemand „Das haben wir immer so gemacht“?',
      'Verwechselt heute noch jemand zwei Kollegen?',
      'Streikt heute noch die Technik?',
      'Lobt heute noch jemand die Kantine oder das Essen?',
      'Verabschiedet sich heute jemand gleich zweimal?',
      'Geht heute noch jemand vor der Chefetage?',
    ],
    frech: [
      'Wann fällt das erste englische Wort, das keiner braucht?',
      'Wann wird zum ersten Mal über jemanden geredet, der nicht da ist?',
      'Schmückt sich heute jemand mit fremder Arbeit?',
      'Lacht heute jemand über einen Chefwitz, der nicht lustig war?',
      'Kommt heute noch jemand mit einer Ausrede durch?',
    ],
    derb: [
      'Wann lästert zum ersten Mal jemand über den Chef oder die Chefin?',
      'Sagt heute noch jemand laut, dass er oder sie kündigen will?',
      'Platzt heute noch jemandem der Kragen?',
    ],
  },
  'firma:feier': {
    harmlos: [
      'Wann beginnt die erste Ansprache?',
      'Wann tanzt die erste Person aus der Chefetage?',
      'Dauert die nächste Rede länger als zehn Minuten?',
      'Ist das Buffet am Ende leer?',
    ],
    frech: ['Wann bietet jemand einem anderen das Du an?', 'Geht heute jemand mit einer Tupperdose vom Buffet?'],
    derb: ['Sagt heute jemand etwas, das am Montag peinlich ist?'],
  },
  'firma:arbeitstag': {
    harmlos: [
      'Wann sagt jemand zum ersten Mal „Mahlzeit“?',
      'Wann endet das nächste Meeting wirklich?',
      'Sagt heute noch jemand: „Du bist stumm geschaltet“?',
      'Schreibt heute noch jemand eine Mail an viel zu viele Leute?',
    ],
    frech: ['Wann macht die erste Person Feierabend?', 'Wird heute noch ein Meeting angesetzt, das eine Mail sein könnte?'],
    derb: ['Beschwert sich heute noch jemand über Gestank in der Küche?'],
  },
  silvester: {
    harmlos: [
      'Wann fragt jemand: „Wie lange noch bis Mitternacht?“',
      'Wann läuft zum ersten Mal ABBA?',
      'Wann geht die erste Person nach Hause?',
      'Wann ist das Essen alle?',
      'Wann schläft die erste Person ein?',
      'Wann kommt die erste Neujahrsnachricht an?',
      'Wann hören wir den ersten Knaller vor der Tür?',
      'Läuft heute noch „Dinner for One“?',
      'Zählen alle gleichzeitig herunter?',
      'Hält heute noch jemand eine Rede?',
      'Verrät heute noch jemand einen Vorsatz fürs neue Jahr?',
      'Klappt um Mitternacht ein Anruf auf Anhieb?',
      'Singt heute noch jemand laut mit?',
      'Bleiben alle bis nach Mitternacht?',
    ],
    frech: [
      'Wann wird der erste Vorsatz schon wieder gebrochen?',
      'Wann behauptet jemand: „Silvester ist überbewertet“?',
      'Verpasst heute jemand den Countdown auf dem Klo?',
      'Weint heute noch jemand vor Rührung?',
      'Prahlt heute noch jemand mit den eigenen Vorsätzen?',
    ],
    derb: [
      'Wann knutschen die ersten zwei nach Mitternacht?',
      'Schreibt heute noch jemand der oder dem Ex „Frohes Neues“?',
      'Lästert heute noch jemand über die Gastgeber?',
    ],
  },
}
