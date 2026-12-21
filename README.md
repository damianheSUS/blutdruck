# Blutdruck

Eine kleine Web-App (PWA), um den Blutdruck jeden Morgen in Ruhe zu messen, die Tablette abzuhaken und dem Arzt einen schönen PDF-Bericht zu zeigen. Gleiche Designsprache wie [teamtaler](https://teamtaler.org): Inter, helle Flächen, Kopfkarte mit Farbverlauf, Radius 20 px, sanfte Übergänge und Haptik.

**Ohne Konto, ohne Server.** Alle Daten liegen in IndexedDB auf dem Gerät. Funktioniert offline.

## Funktionen (Version 1)

- **Geführte Morgenmessung** nach der Deutschen Hochdruckliga: Ruhephase mit Countdown, drei Messungen mit Pause, gewertet wird der Mittelwert aus 2. und 3. Messung.
- **Einzelwert eintragen** oder nachtragen (Datum und Uhrzeit wählbar), Abendmessung optional.
- **Tablette abhaken** (Name und Dosis einstellbar), direkt nach der Messung oder auf der Startseite.
- **Heute**: Morgenwert groß, Zielbereich-Status, Ø 7 Tage, Wochenstreifen.
- **Verlauf**: Diagramm mit Zielband (7 / 30 / 90 Tage), alle Messungen, Notiz bearbeiten oder löschen.
- **PDF-Bericht** für den Arzttermin: Kopf mit Name und Medikation, vier Kennzahlen, Verlauf, eine Zeile pro Tag. Graustufentauglich, Werte über dem Ziel fett.
- **Farbe einstellbar** wie bei teamtaler: drei Hauptfarben plus Material-Farbtafel, Hell/Dunkel/Automatisch.
- **Sicherung** als JSON-Datei exportieren und wieder einspielen.

Die App dokumentiert nur. Sie stellt keine Diagnose; Zielwerte bitte mit dem Arzt abstimmen (Standard: unter 130/80).

## Aufbau

Vanilla JS ohne Build-Schritt.

| Datei | Inhalt |
|---|---|
| `app.js` | Ansichten, geführte Messung, Einstellungen |
| `store.js` | IndexedDB (Messungen, Einnahmen, Einstellungen), Sicherung |
| `theme.js` | Farbpaletten und Design-Tokens (aus teamtaler übernommen) |
| `motion.js` | View Transitions, hochzählende Werte, Haptik |
| `report.js` | PDF-Bericht mit jsPDF + AutoTable und Inter |
| `sw.js` | Offline-Cache (bei Änderungen `VERSION` erhöhen) |

Lokal starten: `python3 -m http.server` im Ordner, dann http://localhost:8000 öffnen.

## Veröffentlichen mit GitHub Pages

Repository → Settings → Pages → „Deploy from a branch“ → Branch `main`, Ordner `/ (root)`. Danach auf dem iPhone in Safari öffnen und „Zum Home-Bildschirm“ wählen.

## Lizenzen

jsPDF und jsPDF-AutoTable (MIT), Schrift Inter (SIL Open Font License), siehe `vendor/`.
