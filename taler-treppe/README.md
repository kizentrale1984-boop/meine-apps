# Die Taler-Treppe

Quizshow für die ganze Familie mit 300 Fragen, 3D-Bühne und der frechen Elster Gloria als Showmasterin. Gespielt wird um Taler, also Spielgeld.

**Spielen:** https://kizentrale1984-boop.github.io/meine-apps/taler-treppe/

## Bedienung

**Alle gegen Gloria** (allein oder als Team)
- 15 Fragen bis zur Million. Antwort antippen, dann einloggen.
- Nach einem Fehler ist die Runde vorbei. Stufe 5 und Stufe 10 sind sicher.
- Joker, je einmal pro Runde: 50:50, Publikum, Telefon. Publikum und Telefon können sich irren.
- Nach Stufe 5 und 10 gibt es eine von drei Überraschungskarten.
- Aufhören und den Gewinn behalten: Menü oben links.

**Jeder gegen jeden** (2 bis 6 Spieler an einem Handy)
- Alle sind reihum dran, jeder mit eigener Figur. Richtig heißt eine Stufe hoch, falsch eine Stufe runter.
- Zwei Joker pro Spieler, jede Art höchstens einmal.
- In der letzten Runde geht es doppelt hoch.
- „Leichtere Fragen“ lässt sich für jeden Spieler einzeln einschalten, zum Beispiel für Kinder.

**Schatzkammer:** Alle gewonnenen Taler sammeln sich dort und schalten neue Bühnen frei (10.000, 60.000 und 250.000 Taler).

**Einstellungen:** Ton, Musik, Countdown (30 Sekunden), Fragen vorlesen, Vibration. Vorlesen geht nur, wenn auf dem Gerät eine deutsche Stimme installiert ist.

Am PC gehen auch die Tasten A bis D, Enter zum Einloggen und M für das Menü.

## Stand

- Version 2.0 (26.12.2026): 300 Fragen, zweite Spielart, Gloria, Überraschungskarten, Schatzkammer mit vier Bühnen, Vorlesen, neue 3D-Optik. Rekord und Einstellungen aus Version 1 werden übernommen.
- Version 1.0 (26.12.2026): 45 Fragen, eine Spielart.

Die Fragen reichen für 20 volle Runden gegen Gloria, bevor sich etwas wiederholt. Nach dem ersten Öffnen läuft das Spiel auch ohne Internet.

## Technik

- `index.html` enthält das ganze Spiel samt Bildern, Fragen und Musik in einer Datei. Sie wird aus dem Ordner `quelle` gebaut und nicht von Hand geändert.
- Nach jeder Änderung in `quelle`: `python3 quelle/bauen.py`, danach in `sw.js` die Nummer im Namen `taler-treppe-v2` um eins erhöhen.
- Neue Fragen kommen in `quelle/fragen.js`, die richtige Antwort immer zuerst. Glorias Sprüche stehen in `quelle/sprueche.js`, Regeln und Beträge oben in `quelle/kern.js`.
- `quelle/3d` enthält die Skripte, mit denen die 3D-Bilder berechnet wurden (Python mit Blender). Zum Spielen braucht man sie nicht.
- `sw.js` ist der Offline-Modus, `manifest.webmanifest` und die Symbole braucht die Installation.
- Schriften: Lilita One und Shrikhand, beide frei nutzbar (SIL Open Font License, Texte liegen dabei).

## Datenschutz

Keine Werbung, kein Tracking, keine fremden Dienste. Namen, Rekord, Schatzkammer und Einstellungen bleiben nur auf dem Gerät. Zum Vorlesen nutzt die App nur Stimmen, die auf dem Gerät selbst laufen.
