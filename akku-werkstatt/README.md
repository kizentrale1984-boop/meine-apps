# Akku-Werkstatt

Lernspiel: Wie wird ein Lithium-Akku gebaut, mit welchem Werkzeug und was kostet das? Ohne Werbung, ohne Tracking, offline spielbar.

**Adresse:** https://kizentrale1984-boop.github.io/meine-apps/akku-werkstatt/

> Lernspiel, keine Bauanleitung. Falsch gebaute Lithium-Akkus können noch Stunden später brennen.

## Stand
Fassung 1.0 (29.12.2026), Etappe 1: Grundlagen, Einkauf, Werkzeugakku mit 18 V (5S2P). Etappe 2 (Fatbike-Akku) ist geplant.

## Bedienung
Neun Stationen der Reihe nach. Jede gibt bis zu drei Sterne: ein Stern Abzug je Fehler, mindestens einer bleibt. Am Ende jeder Station kommt eine Frage zum Merken.

1. Die Zelle: laden und entladen
2. Schalten: Reihe und parallel
3. Einkauf: richtige Teile, echte Richtpreise
4. Sortieren: Zellen messen
5. Einsetzen: Plus, Minus, Isolierringe
6. Schweißen: Nickelband, richtiger Moment
7. Elektronik: Messkabel des BMS
8. Prüfen: freigeben oder stoppen, erstes Laden, Schrauben
9. Kassensturz: lohnt es sich?

## Technik
- Alles in `index.html` (HTML, CSS, JavaScript), keine Bibliotheken. Töne und Bilder entstehen im Browser.
- Preise stehen in `WAREN`, dazu `ORIGINAL`, `NACHBAU` und `PREISSTAND`.
- Spielstand: `localStorage`, Schlüssel `akku-werkstatt-stand`. Er verlässt das Gerät nicht.
- Bei jeder neuen Fassung `CACHE` in `sw.js` und `FASSUNG` in `index.html` erhöhen.
- Schrift: Barlow und Barlow Condensed (The Barlow Project Authors, SIL Open Font License 1.1, https://openfontlicense.org), liegt als Datei bei.
