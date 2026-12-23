# Event Games

Web-App mit Mini-Games für kleine Gruppen auf Events. Grundlage ist `docs/bauanleitung-version-1.md`: vor jedem Arbeitspaket vollständig lesen. Punkte mit **[E]** hat das Team entschieden, die ändert nur das Team.

## Arbeitsweise

- Antworten auf Deutsch, Technisches kurz und einfach erklären.
- Der Stand steht in `FORTSCHRITT.md`. Nach jedem Paket aktualisieren.
- Ein Paket endet mit bestandenen Tests, angesehenen Screenshots (360 und 430 Pixel), Commit und Push auf `main`.
- Nichts aus Abschnitt 10 der Bauanleitung und keine weiteren Spielideen ohne Go des Teams bauen. Das Go gibt es seit dem 23.12.2026 für Hochzeit, Freundetreffen, Odds Game, Real-Life-Aufgaben und Foto-Bingo.
- Das Repository ist öffentlich: keine echten Namen, Schlüssel oder privaten Angaben, auch nicht in Tests. Beispielnamen: Alex, Kim, Toni, Robin.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run dev` | App lokal starten |
| `npm run typen` | TypeScript prüfen |
| `npm test` | Tests der Spiellogik |
| `npm run e2e -- --trace off` | baut die App und spielt sie im Browser durch, Bilder landen in `screenshots/` |
| `npm run icons` | PNG-Icons aus `public/icon.svg` erzeugen |

GitHub Actions prüft Typen und Spiellogik bei jedem Push und veröffentlicht dann. Die Browser-Tests laufen nur lokal, also vor dem Push selbst starten.

## Aufbau

- `src/logik/`: reine Funktionen ohne React und Browser. Zeit, IDs und Zufall kommen als Parameter hinein, damit alles testbar bleibt und mehrere Handys später möglich sind.
- `src/inhalte/`: alle Texte und Listen
- `src/oberflaeche/`: React-Bildschirme, je Spiel ein Unterordner
- `src/stil/`: alles, was das Aussehen ausmacht: Farben und Schriften in `thema.css`, Regeln in `stil.css`, dazu die Bilder für Events und Punkte. Das Team legt den endgültigen Stil erst nach Version 1 fest. Deshalb Farben, Schriften und stilspezifische Bilder nur hier ändern und in den Bildschirmen keine festen Farben verwenden.
- `tests/`: Spiellogik, `e2e/`: Browser

Jede Änderung läuft über eine Aktion in `src/logik/zustand.ts`, die Regeln eines Spiels stehen in seiner eigenen Datei. Gewinner und Punkte werden immer aus den Runden berechnet (`src/logik/runden.ts`) und nie gespeichert. So stimmt nach dem Rückgängigmachen alles von selbst.

**Speicherformat:** Ändert sich der Aufbau von `AppZustand`, in `src/logik/speicher.ts` die `VERSION` erhöhen, einen Umbau für alte Stände ergänzen, die Prüfung anpassen und einen Test dazu schreiben. Sonst verlieren Leute ihren laufenden Abend.

**Fotos** aus dem Foto-Bingo liegen getrennt davon in IndexedDB (`src/oberflaeche/foto/fotos.ts`), im Zustand steht nur ihre ID. `App.tsx` löscht alles, was keine Runde mehr braucht.

## Gestaltung (vorläufig)

Kneipentisch bei Nacht: Flaschengrün, Pappe, Biergelb. Jedes Event ist ein Bierdeckel, Punkte sind eine Strichliste. Überschriften in Caprasimo, Text in Familjen Grotesk, beide liegen in der App. Tippflächen mindestens 48 Pixel, `e2e/hilfe.ts` prüft das.

## Stolperfallen

- `useEffect(() => scrollTo(0, 0))` lässt die App abstürzen, weil neue Browser dort ein Promise zurückgeben. Immer geschweifte Klammern setzen.
- Safari und die installierte App teilen sich auf dem iPhone keinen Speicher. Deshalb kommt der Installationshinweis vor dem ersten Abend.
- Ein gesperrtes Handy kann ohne Server nicht zuverlässig melden, dass eine Zeit abgelaufen ist.
