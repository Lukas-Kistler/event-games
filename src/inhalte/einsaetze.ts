/*
 * Vorschläge für den Einsatz einer Runde.
 * Einsätze haben immer eine Variante ohne Alkohol, niemand muss trinken.
 */
import type { NachDerbheit } from './themen'

export const EINSAETZE: NachDerbheit<string> = {
  harmlos: [
    'Wer verliert, holt die nächste Runde Getränke, jeder nimmt, was er mag',
    'Wer verliert, macht allen ein ehrliches Kompliment',
    'Wer gewinnt, bestimmt die nächsten drei Songs',
    'Wer verliert, passt eine Stunde auf die Jacken auf',
    'Wer gewinnt, bekommt den besten Sitzplatz',
    'Wer verliert, schießt das nächste Gruppenfoto',
  ],
  frech: [
    'Wer verliert, hält eine Rede auf ein Möbelstück',
    'Wer verliert, redet zehn Minuten nur in Reimen',
    'Wer gewinnt, wird bis zum Ende mit „Hoheit“ angesprochen',
    'Wer verliert, zeigt das peinlichste Selfie auf dem Handy',
    'Wer verliert, tanzt ein Lied lang allein',
  ],
  derb: [
    'Wer verliert, liest die letzte peinliche Nachricht vor, ohne Namen',
    'Wer verliert, beichtet die schlimmste Ausrede des Jahres',
    'Wer verliert, singt den Refrain des nächsten Songs laut mit',
    'Wer verliert, erzählt vom miesesten Date, ohne Namen',
  ],
}
