# Die Taler-Treppe

Quizshow für die ganze Familie: 15 Fragen bis zur Million (Spielgeld).

**Spielen:** https://kizentrale1984-boop.github.io/meine-apps/taler-treppe/

## Bedienung
- Antwort antippen, dann einloggen. Am PC gehen auch die Tasten A bis D und Enter.
- Joker, je einmal pro Runde: 50:50, Publikum, Telefon. Publikum und Telefon können sich irren.
- Sichere Stufen: 5 und 10.
- „Aufhören“ beendet die Runde mit dem bisherigen Gewinn.
- Musik und Countdown (30 Sekunden) lassen sich auf der Startseite abschalten.

## Stand
Version 1.0 (26.12.2026): 45 Fragen aus Allgemeinwissen, Börse und Geld, Tiere. Läuft nach dem ersten Öffnen auch ohne Internet.

## Technik
- `index.html` enthält das ganze Spiel samt Fragen und Musik. Keine fremden Bibliotheken.
- Neue Fragen: im Abschnitt „Fragen“ eintragen, die richtige Antwort immer zuerst.
- `sw.js` ist der Offline-Modus, `manifest.webmanifest` und die Symbole braucht die Installation.
- Rekord und Einstellungen bleiben nur auf dem Gerät. Keine Werbung, kein Tracking.
