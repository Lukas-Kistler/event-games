# Bauanleitung: Event Games, Version 1

Stand: 23.12.2026. „Event Games“ ist ein Arbeitstitel.

Punkte mit **[E]** hat das Team entschieden. Alles andere sind Vorgaben von Claude, die das Team jederzeit ändern kann.

## 1. Worum es geht

Eine Web-App fürs Handy mit Mini-Games für kleine Gruppen, die auf einem Event etwas zu tun brauchen. Niemand soll mehr aus Langeweile in die Wetter-App schauen müssen, um beschäftigt zu wirken. **[E]**

- Die Gruppe spielt für sich. Der Veranstalter hat nichts damit zu tun. **[E]**
- Die Spiele beziehen sich auf das, was auf dem Event wirklich passiert. **[E]**
- Zielgruppe ist zuerst der eigene Freundeskreis, mit iPhones und Android-Handys. **[E]**
- App Store und Geld verdienen kommen erst infrage, wenn die App dort gut ankommt. **[E]**

## 2. Umfang

**Version 1 enthält:**
- ein Handy, das herumgereicht wird **[E]**
- drei Spiele: Moment-Bingo, Live-Prognosen, Wörter einbauen **[E]**
- vier Event-Typen: Geburtstag, Bar Hopping, Firmenevent / Büro, Silvester **[E]**
- eine Rangliste für den ganzen Abend

**Nicht in Version 1:**
- Spielen auf mehreren Handys. Darüber entscheidet das Team nach Version 1. **[E]**
- Konten, Server, Tracking, Werbung
- Odds Game, Foto-Bingo, Real-Life-Aufgaben und weitere Spielideen

Spiellogik und Oberfläche werden getrennt gebaut, damit mehrere Handys später ohne Neubau möglich sind.

## 3. Ablauf in der App

1. **Event wählen:** Geburtstag, Bar Hopping, Firmenevent / Büro oder Silvester.
   - Geburtstag fragt zusätzlich nach der Altersspanne: 18–25, 26–45 oder 46+.
   - Firmenevent / Büro fragt: Feier oder normaler Arbeitstag?
2. **Derbheit wählen [E]:** harmlos, frech oder derb. „Frech“ enthält auch harmlose Einträge, „derb“ enthält alle.
3. **Spieler eintragen:** 2 bis 10 Namen.
4. **Spiel wählen.** Mehrere Spiele können gleichzeitig laufen, z. B. Bingo den ganzen Abend und Prognosen nebenbei.
5. **Einsatz festlegen [E]:** Freitext vor jeder Runde, mit ein paar Vorschlägen. Darf leer bleiben. Am Ende der Runde wird er groß angezeigt.
6. **Startseite des Abends:** laufende Spiele, Rangliste, neues Spiel starten, Abend beenden.

Der Spielstand wird ständig lokal gespeichert. Wird die App geschlossen oder das Handy gesperrt, geht es an derselben Stelle weiter.

## 4. Die Spiele

### 4.1 Moment-Bingo

**Inhalte [E]:** Die App schlägt passende Einträge vor. Die Gruppe kann jeden ersetzen, löschen, neu würfeln oder eigene ergänzen. Danach verteilt die App sie zufällig, damit sich niemand eine leichte Karte bauen kann.

**Karte:** 4 × 4 Felder. Vorgeschlagen werden 24 Einträge, nötig sind mindestens 16. Bei weniger als 20 weist die App darauf hin, dass sich die Karten stark ähneln.

**Modus, vor der Runde wählbar [E]:**
- **Jeder eine eigene Karte:** Alle Karten liegen auf demselben Handy, man wechselt per Wischen oder Namensleiste. Passiert etwas, tippt man es einmal an. Es wird dann auf allen Karten markiert, die es enthalten. Wer zuerst eine Reihe, Spalte oder Diagonale voll hat, gewinnt. Bei Gleichstand gewinnen alle Betroffenen.
- **Eine Karte für alle:** Die Gruppe spielt gemeinsam gegen die Zeit. Vor der Runde legt sie Ziel und Ende fest, z. B. „2 Reihen bis 23 Uhr“.

**Weitere Regeln:**
- Eine Markierung lässt sich rückgängig machen, auch wenn sie das Bingo ausgelöst hat.
- Nach dem ersten Bingo kann die Gruppe aufhören oder weiterspielen.
- Punkte: 5 für jeden Gewinner. Im gemeinsamen Modus bekommt jeder 3, wenn das Ziel erreicht ist.

### 4.2 Live-Prognosen

**Zwei Arten:**
- **Ja/Nein:** „Hält heute noch jemand eine Rede?“
- **Uhrzeit:** „Wann singt der Erste laut mit?“ Zusätzlich gibt es den Tipp „passiert nicht“.

**Ablauf:**
1. Prognose aus den Vorschlägen wählen oder selbst schreiben. Optional ein Ende festlegen.
2. Das Handy geht herum, jeder tippt verdeckt. Zwischen zwei Spielern steht ein neutraler Bildschirm „Gib das Handy an …“.
3. Haben alle getippt, werden die Tipps gezeigt und gesperrt.
4. Die Gruppe löst auf: „Jetzt passiert“ übernimmt die aktuelle Uhrzeit, die sich korrigieren lässt. Alternativ „nicht passiert“.

**Punkte:**
- Ja/Nein richtig: 2
- Uhrzeit am nächsten dran: 3, bei Gleichstand für alle Betroffenen
- „Passiert nicht“ richtig getippt: 3
- Ist es nicht passiert und niemand hat das getippt, gibt es keine Punkte.

**Wichtig:** Abende gehen über Mitternacht. 23:50 und 00:10 liegen 20 Minuten auseinander. Tipps werden deshalb als vollständige Zeitpunkte gespeichert. Eine getippte Uhrzeit meint immer den nächsten passenden Zeitpunkt ab jetzt.

Mehrere Prognosen können gleichzeitig offen sein.

### 4.3 Wörter einbauen

Jeder bekommt ein geheimes Wort und muss es unauffällig in ein Gespräch mit jemandem einbauen, der nicht mitspielt. **[E]**

**Prüfung, vor der Runde wählbar [E]:**
- **Vertrauen:** Man hakt es selbst ab.
- **Mitspieler:** Die App lost einen Zeugen aus. Nur er sieht das Wort ebenfalls und bestätigt es.

**Ablauf:**
1. Das Handy geht herum. Das Wort ist nur sichtbar, solange man den Finger auf dem Bildschirm hält.
2. Jeder darf sein Wort einmal tauschen.
3. Danach startet die Runde, wahlweise mit Zeitlimit (15, 30 oder 60 Minuten) oder ohne.
4. Ergebnis je Spieler: geschafft, aufgeflogen oder nicht geschafft.

**Punkte:** leichtes Wort 1, mittleres 2, schweres 3. Aufgeflogen oder nicht geschafft: 0.

Vorgeschlagene Wörter lassen sich bearbeiten. Wer eigene Wörter einträgt, wählt die Schwierigkeit selbst. Die App achtet darauf, dass niemand ein Wort bekommt, das er selbst eingetragen hat, soweit das möglich ist.

## 5. Inhalte

Alle Texte auf Deutsch, in getrennten Dateien statt im Programmcode, damit das Team sie leicht ergänzen kann.

| Inhalt | Mindestmenge |
|---|---|
| Bingo-Einträge | 40 je Event-Typ, davon mindestens 24 harmlos |
| Prognosen | 20 je Event-Typ, davon mindestens 12 harmlos, beide Arten gemischt |
| Wörter | 90 insgesamt, je 30 leicht, mittel und schwer |
| Vorschläge für den Einsatz | 15, nach Derbheit sortiert |

Bei Geburtstag kommen je Altersspanne mindestens 10 eigene Bingo-Einträge und 5 eigene Prognosen dazu. Dasselbe gilt für Feier und Arbeitstag bei Firmenevent / Büro.

**So klingen gute Einträge:** konkret, beobachtbar, eindeutig zu entscheiden.
- Gut: „Jemand sagt: Früher war das anders.“
- Schlecht: „Die Stimmung ist gut.“

**Grenzen, auch bei „derb“:**
- keine Witze über Aussehen, Herkunft, Religion, Behinderung oder sexuelle Orientierung
- niemanden heimlich filmen, anfassen oder bedrängen
- kein Trinkzwang; Einsätze haben immer eine Variante ohne Alkohol
- nichts Gefährliches oder Verbotenes, an Silvester auch nichts mit Feuerwerk

## 6. Bedienung und Aussehen

- Fürs Hochformat gebaut, gut lesbar ab 360 Pixel Breite, mit einer Hand bedienbar
- Dunkles Design als Standard, weil auf Events oft wenig Licht ist und ein helles Display auffällt
- Große Tippflächen, mindestens 48 Pixel
- Kein Ton, höchstens kurze Vibration, wo das Gerät es kann
- Vom Öffnen der App bis zur ersten Runde höchstens eine Minute
- Eigener, frecher Stil, der nach einem Abend mit Freunden aussieht und nicht nach Büro-Software
- Kurze Texte, Du-Form, keine Anleitungen, die man lesen muss

## 7. Technik

- Vite, React und TypeScript
- Installierbare Web-App (Manifest, Icons, Service Worker), die nach dem ersten Laden ohne Internet läuft
- Lokale Speicherung im Browser mit Versionsnummer, damit spätere Updates alte Spielstände nicht kaputt machen
- Kein Server, keine externen Schriften, Skripte oder Tracker
- Spiellogik als reine Funktionen in eigenen Dateien, getrennt von der Oberfläche
- Veröffentlichung über GitHub Actions auf GitHub Pages. Die Adresse hat den Unterpfad `/event-games/`; Vite-Basis, Manifest und Service Worker müssen dazu passen.
- Das Repository ist öffentlich: keine Passwörter, Schlüssel, echten Namen oder privaten Angaben hineinschreiben

## 8. Arbeitspakete

Jedes Paket endet mit bestandenen Tests, einem Commit, einem Push und einer kurzen Zusammenfassung auf Deutsch.

1. **Grundgerüst:** Projekt, Design, Ablauf bis zur Startseite des Abends, Speicherung, automatische Veröffentlichung. **Danach anhalten**, damit das Team den Link auf iPhone und Android testen kann.
2. **Moment-Bingo** mit beiden Modi
3. **Live-Prognosen**
4. **Wörter einbauen**
5. **Inhalte und Feinschliff:** alle Listen vollständig, Rangliste, Abendabschluss, Offline-Test

Die Pakete 2 bis 5 können nach dem Go zu Paket 1 ohne weitere Rückfrage durchlaufen. Reicht das Nutzungslimit nicht, geht es beim nächsten offenen Paket weiter. Der Stand steht in `FORTSCHRITT.md`.

## 9. Fertig ist Version 1, wenn

- alle drei Spiele auf einem Handy von Anfang bis Ende spielbar sind
- automatische Tests mindestens das abdecken: Bingo-Erkennung in allen Richtungen, zufällige Verteilung ohne doppelte Einträge auf einer Karte, Rückgängigmachen, Gleichstände, Prognosen über Mitternacht, Punkte, Laden eines gespeicherten Abends
- ein automatischer Durchlauf im Browser in Handygröße jedes Spiel einmal komplett spielt
- Screenshots aller Bildschirme bei 360 und 430 Pixel Breite angesehen wurden und nichts abgeschnitten ist
- die App nach dem ersten Laden im Flugmodus startet
- kein geheimes Wort und kein verdeckter Tipp versehentlich für andere sichtbar ist
- die Mindestmengen aus Abschnitt 5 erreicht sind

## 10. Ideen für danach

- Jeder am eigenen Handy, Beitritt per Code
- Odds Game: „Wie hoch sind die Chancen, dass du …“, beide nennen eine Zahl
- Foto-Bingo, Real-Life-Aufgaben, Agenten-Mission, Backstory
- Weitere Event-Typen: Hochzeit, Freundetreffen, Junggesellenabschied, Konzert / Festival
- Tarnknopf: Ein Tipp, und die App sieht aus wie eine Wetter-App

Nichts davon ohne ausdrückliches Go des Teams bauen.
