# Akku-Werkstatt

Lernspiel: Wie werden Lithium-Akkus für Werkzeug und Fatbike gebaut, welches Gehäuse brauchen sie und was kostet das? Ohne Werbung, ohne Tracking, offline spielbar.

**Adresse:** https://kizentrale1984-boop.github.io/meine-apps/akku-werkstatt/

> Lernspiel, keine Bauanleitung. Falsch gebaute Lithium-Akkus können noch Stunden später brennen.

## Stand
Fassung 2.0 (29.12.2026): Teil 2 mit Fatbike-Akku und Gehäusen ist neu. Teil 1 ist unverändert, der Spielstand bleibt erhalten.

## Bedienung
Oben zwischen Teil 1 und Teil 2 wechseln. Teil 2 kann jederzeit begonnen werden. Jede Station gibt bis zu drei Sterne und endet mit einer Frage zum Merken.

**Teil 1, Werkzeugakku 18 V:** 1 Die Zelle, 2 Schalten, 3 Einkauf, 4 Sortieren, 5 Einsetzen, 6 Schweißen, 7 Elektronik, 8 Prüfen, 9 Kassensturz

**Teil 2, Fatbike 48 V:** 10 Akkuplan, 11 Gehäusewahl, 12 Gehäuse-Labor (3D-Druck), 13 Einbau, 14 Probefahrt, 15 Abrechnung

Dazu Lexikon, Gehäuse-Ratgeber und Notfallkarte.

## Technik
- Alles in `index.html` (HTML, CSS, JavaScript), keine Bibliotheken. Töne und Bilder entstehen im Browser.
- Preise stehen in `WAREN`, `ORIGINAL`, `NACHBAU`, `GEH`, `STOFF`, `FAT` und `PREISSTAND`.
- Spielstand: `localStorage`, Schlüssel `akku-werkstatt-stand`. Er verlässt das Gerät nicht.
- Bei jeder neuen Fassung `CACHE` in `sw.js` und `FASSUNG` in `index.html` erhöhen.
- Schrift: Barlow und Barlow Condensed (The Barlow Project Authors, SIL Open Font License 1.1, https://openfontlicense.org), liegt als Datei bei.
