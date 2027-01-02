# Fatbike-Werkstatt

3D-Spiel fürs Handy: Kunden annehmen, Fatbikes reparieren, Geld verdienen und ausbauen. Später kommt eine Fabrik dazu, in der Fatbikes am Fließband entstehen. Keine Werbung, kein Tracking.

**Spielen:** https://kizentrale1984-boop.github.io/meine-apps/fatbike-werkstatt/

## Bedienung
- Finger aufs Bild legen und ziehen (PC: Maus oder Pfeiltasten). Stehen bleiben heißt arbeiten, kassieren oder freischalten.
- Menü oben rechts: Musik, Töne, als App installieren, neu anfangen, Quellenangaben.

## Stand: Version 3 (02.01.2027)
- **Werkstatt:** Reifen und Akkus tauschen, 7 Ausbauten.
- **Fabrik** (ab 1.500 €, wenn der Mechaniker da ist): Rahmenbau, Lackiererei, Gabel & Lenker, Motor-Räder, Akkubau, Elektronik, Bremsen & Kette, Endkontrolle. Dazu Helfer und Verbesserungen.
- **Aufträge** oben links: erledigen, antippen, Belohnung bekommen. Es kommen immer neue nach.
- **Büro** (350 €): Lohn, Helfer-Tempo, Goldkunden und Fatbike-Preis in je 10 Stufen verbessern.
- **Goldkunden** mit Stern zahlen dreimal so viel.
- **Pause:** Helfer verdienen weiter, während das Spiel zu ist (höchstens für 60 Minuten).
- Der Spielstand liegt nur auf dem jeweiligen Gerät im Browser. Nach dem ersten Laden geht das Spiel auch ohne Internet.

## Quellen und Lizenzen
- **Musik:** „Snap Happy“ von Shane Ivers, https://www.silvermansound.com, Lizenz [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Geändert: leiser gemacht, Ende gekürzt. Die Namensnennung hier und im Spielmenü muss bleiben.
- Skelett, Bewegungen, Häuser, Autos, Möbel: KayKit von Kay Lousberg, www.kaylousberg.com (CC0)
- Technik: three.js (MIT)
- Schrift: Baloo 2 (SIL Open Font License, siehe `SCHRIFT-LIZENZ.txt`)

## Ändern
`index.html` nie von Hand ändern. Sie wird aus dem Ordner `quelle` gebaut, Anleitung in `quelle/LIES-MICH.md`. Danach in `sw.js` die Nummer im Namen `fatbike-werkstatt-v3` erhöhen.
