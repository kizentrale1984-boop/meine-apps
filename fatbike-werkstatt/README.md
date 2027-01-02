# Fatbike-Werkstatt

3D-Spiel fürs Handy: Kunden annehmen, Fatbikes reparieren, Geld verdienen und ausbauen. Später kommt eine Fabrik dazu, in der Fatbikes am Fließband entstehen. Keine Werbung, kein Tracking.

**Spielen:** https://kizentrale1984-boop.github.io/meine-apps/fatbike-werkstatt/

## Bedienung
- Finger aufs Bild legen und ziehen (PC: Maus oder Pfeiltasten). Stehen bleiben heißt arbeiten, kassieren oder freischalten.
- Menü oben rechts: Musik, Töne, Vibration, Tag und Abend, Bildrate zeigen, Fatbike fahren, neu anfangen, als App installieren, Quellenangaben.

## Stand: Version 5 (02.01.2027)
- **Stufe 1, Werkstatt:** Reifen und Akkus tauschen, 7 Ausbauten.
- **Stufe 2, Fabrik:** Fließband mit 8 Stationen, Helfer, eigenes Fatbike zum Fahren, Bikepark.
- **Stufe 3, Laden** (15.000 €, wenn die Fabrik fertige Räder baut): vier Regale, Kasse, zwei Podeste für Fatbikes aus der eigenen Fabrik, drei Helfer.
- **Bikepark:** 45 Sekunden Münzen sammeln, Sprünge und Salto geben Extra-Münzen. Danach 3 Minuten Pause.
- **Büro** (350 €): fünf Verbesserungen in je 10 Stufen, dazu Outfits, Frisuren und Farben.
- **Einrichten** (Reiter im Büro): 8 Böden und 8 Wandfarben für jeden Raum, 10 Deko-Stücke für die Werkstatt, darunter Aquarium, Lichterkette und ein Hund. Jedes Stück bringt 2 % mehr Einnahmen.
- **Tag und Abend:** Das Licht wechselt alle paar Minuten, abends leuchten Laternen und Lichterkette. Im Menü abschaltbar.
- **Aufträge** oben links: erledigen und antippen. Zweimal tippen tauscht einen Auftrag.
- **Stoßzeit:** ab und zu 40 Sekunden doppelter Lohn. **Goldkunden** zahlen das Dreifache.
- **Pause:** Helfer verdienen weiter, während das Spiel zu ist (höchstens für 60 Minuten).
- **Flüssiger als Version 4:** rund 60 % weniger Dreiecke pro Bild. Wird ein Handy trotzdem zu langsam, sinkt die Schärfe automatisch in kleinen Stufen.
- Der Spielstand liegt nur auf dem jeweiligen Gerät im Browser. Nach dem ersten Laden geht das Spiel auch ohne Internet.

## Quellen und Lizenzen
- **Musik:** „Snap Happy“ von Shane Ivers, https://www.silvermansound.com, Lizenz [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Geändert: leiser gemacht, Ende gekürzt. Die Namensnennung hier und im Spielmenü muss bleiben.
- Skelett, Bewegungen, Häuser, Autos, Möbel: KayKit von Kay Lousberg, www.kaylousberg.com (CC0)
- Technik: three.js (MIT)
- Schrift: Baloo 2 (SIL Open Font License, siehe `SCHRIFT-LIZENZ.txt`)

## Ändern
`index.html` nie von Hand ändern. Sie wird aus dem Ordner `quelle` gebaut, Anleitung in `quelle/LIES-MICH.md`. Danach in `sw.js` die Nummer im Namen `fatbike-werkstatt-v5` erhöhen.
