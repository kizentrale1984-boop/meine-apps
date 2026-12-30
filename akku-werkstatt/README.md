# Akku-Werkstatt

Lernspiel: Wie werden Lithium-Akkus für Werkzeug und Fatbike gebaut, welches Gehäuse brauchen sie und was kostet das? Ohne Werbung, ohne Tracking, offline spielbar.

**Adresse:** https://kizentrale1984-boop.github.io/meine-apps/akku-werkstatt/

> Lernspiel, keine Bauanleitung. Falsch gebaute Lithium-Akkus können noch Stunden später brennen.

## Stand
Fassung 3.0 (30.12.2026): Teil 3 „Echt bauen“ ist neu, mit fotoähnlichen Bauteilen. Teil 1 und 2 bleiben erhalten, der Spielstand auch.

## Bedienung
Oben zwischen den drei Teilen wechseln. Teil 2 und 3 können jederzeit begonnen werden. In Teil 1 und 2 gibt jede Station bis zu drei Sterne und endet mit einer Frage zum Merken.

**Teil 1, Werkzeugakku 18 V:** 1 Die Zelle, 2 Schalten, 3 Einkauf, 4 Sortieren, 5 Einsetzen, 6 Schweißen, 7 Elektronik, 8 Prüfen, 9 Kassensturz

**Teil 2, Fatbike 48 V:** 10 Akkuplan, 11 Gehäusewahl, 12 Gehäuse-Labor (3D-Druck), 13 Einbau, 14 Probefahrt, 15 Abrechnung

**Teil 3, Echt bauen:** 24 Fatbike-Akkus aus Einzelteilen (Zelle 18650 oder 21700, 10S, 13S oder 14S, 2P bis 5P). Elf Schritte: Planen, Zellen einsetzen, Probeschweißen, Vorderseite, Rückseite, BMS auswählen, Messkabel anlöten, Messkabel prüfen, dicke Kabel, Isolieren, Endprüfung. Angefangene Akkus werden gemerkt, fertige gesammelt.

Dazu Lexikon, Gehäuse-Ratgeber und Notfallkarte.

## Technik
- Teil 1 und 2 in `index.html`, Teil 3 in `teil3.js`, keine Bibliotheken.
- Bilder der Bauteile in `teil3/`, eigene 3D-Modelle (Quelle in `bilder-quelle/`). Die App setzt sie auf einem Canvas zu jeder Kombination zusammen.
- Preise stehen in `WAREN`, `ORIGINAL`, `NACHBAU`, `GEH`, `STOFF`, `FAT` und `PREISSTAND`.
- Spielstand: `localStorage`, Schlüssel `akku-werkstatt-stand`. Er verlässt das Gerät nicht.
- Bei jeder neuen Fassung `CACHE` in `sw.js` und `FASSUNG` in `index.html` erhöhen.
- Schrift: Barlow und Barlow Condensed (The Barlow Project Authors, SIL Open Font License 1.1, https://openfontlicense.org), liegt als Datei bei.
