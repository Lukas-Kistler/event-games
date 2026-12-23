/*
 * Mutproben fürs Odds Game. Jede setzt den Satz „Wie hoch sind die Chancen, dass du …“ fort,
 * ohne Fragezeichen am Ende. Höchstens 90 Zeichen.
 * Auch bei „derb“ gilt: keine Witze über Aussehen, Herkunft, Religion, Behinderung
 * oder sexuelle Orientierung, niemanden heimlich filmen, anfassen oder bedrängen,
 * kein Trinkzwang, nichts Gefährliches oder Verbotenes.
 */
import type { NachDerbheit } from './themen'

export const MUTPROBEN: NachDerbheit<string> = {
  harmlos: [
    'einen Song deiner Wahl laut mitsummst, bis jemand ihn erkennt',
    'jemandem hier ein ehrliches Kompliment machst',
    'die nächsten fünf Minuten nur flüsterst',
    'allen Getränke bringst, jedem, was er mag',
    'ein Gedicht mit vier Zeilen über diesen Abend aufsagst',
    'dein peinlichstes Selfie zeigst',
    'eine Minute lang wie ein Nachrichtensprecher redest',
    'deinen besten Tanzschritt vorführst',
    'den nächsten Witz erzählst und selbst nicht lachst',
    'deine letzte Suchanfrage vorliest',
    'bis zum Ende der Runde im Stehen spielst',
    'eine Rede auf den Tisch vor dir hältst',
    'jeden Satz mit „mein Lieber“ oder „meine Liebe“ beendest',
    'eine Person hier pantomimisch nachmachst und wir raten',
    'jemanden anrufst, nur um „Ich hab dich lieb“ zu sagen',
  ],
  frech: [
    'jemand Fremden fragst, ob ihr euch aus dem Yogakurs kennt',
    'laut in den Raum fragst, wer Lust auf Polonaise hat',
    'jemand Fremden nach dem besten Rat fürs Leben fragst',
    'ein Lied lang allein tanzt, egal was läuft',
    'dein Handy für zehn Minuten abgibst',
    'eine Sprachnachricht singst und sie abschickst',
    'einem Fremden begeistert von deinem Lieblingsgemüse erzählst',
    'dein Hintergrundbild für heute von der Gruppe aussuchen lässt',
    'die nächsten zehn Minuten nur in Fragen sprichst',
    'dich bei jemand Fremdem mit einem Fantasienamen vorstellst',
    'deinen Status für eine Stunde auf „Ich liebe Rosenkohl“ stellst',
    'jemanden um ein Autogramm bittest, als wäre die Person berühmt',
    'die letzte Nachricht auf deinem Handy dramatisch vorliest',
    'jemand Fremden zu Schere, Stein, Papier herausforderst',
    'auf die nächste Frage nur mit einem Liedtext antwortest',
  ],
  derb: [
    'die peinlichste Geschichte deines Lebens erzählst',
    'die Gruppe deine nächste Nachricht an einen Freund schreiben lässt',
    'dein schlimmstes Date in allen Einzelheiten beschreibst',
    'laut verkündest, dass du gleich kurz aufs Klo musst, und zwar lange',
    'deinen letzten Chat mit dem Schwarm vorliest, ohne Namen',
    'verrätst, mit wem aus der Gruppe du nie zusammenwohnen könntest',
    'einem Fremden erzählst, dass dir gerade ein Pups entwischt ist',
    'deinen Suchverlauf von gestern zeigst',
    'einen glühenden Liebesbrief an deinen Kühlschrank vorträgst',
    'zugibst, was du in dieser Gruppe noch nie erzählt hast',
    'so laut rülpst, wie du kannst',
    'ein Lied über deinen letzten Kater oder deine letzte Lebensmittelvergiftung singst',
  ],
}
