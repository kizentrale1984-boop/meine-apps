# Fatbike-Werkstatt – Stand 02.01.2027 (Fassung 5, `sw.js` v5)

**Zweck:** Handyspiel im Stil von „My Perfect Hotel“, Thema Fatbike-Werkstatt. Eigene Figuren und Grafiken, keine Werbung, kein Tracking, keine fremden Server.

**Bedienung:** Finger aufs Bild und ziehen (PC: Maus oder Pfeiltasten). Stehen bleiben = arbeiten, kassieren, freischalten. Menü oben rechts: Musik, Töne, Vibration, Neu anfangen, Quellenangaben.

**Stufe 1 Werkstatt:** Kunde annehmen -> Reifen/Akku holen -> reparieren -> Geld einsammeln. 7 Ausbauten (80 bis 700 €).
**Stufe 2 Fabrik (1.500 €, erst nach dem Mechaniker):** Fließband mit 8 Stationen: Rahmenbau, Lackiererei, Gabel & Lenker, Motor-Räder, Akkubau, Elektronik, Bremsen & Kette, Endkontrolle. Material von der Insel in die Kisten bringen. Jede Station erhöht den Verkaufswert (60 bis 800 €). Dazu 2. Mechaniker, 2 Lageristen, 6 Teile tragen, schneller laufen, schnelles Band. Neben einer Station stehen = arbeitet schneller.

**Neu in Fassung 3:** Aufträge (`AUF`, `auftragNeu`), Büro mit 4 Verbesserungen zu je 10 Stufen (`BUE`), Goldkunden (dreifacher Lohn), Einnahmen in der Pause (`rueckkehr`, höchstens 60 Minuten), Kameraschwenk zu neuen Feldern, Staub, Herzen, Vibration, Meldung statt ewigem Laden ohne 3D, zweite Sparstufe für langsame Handys (kleinere Schattenkarte).

**Neu in Fassung 4:** Stufe 3 Laden (`laden.js`: Regale, Gäste, Kasse, Podeste, Team; fertige Räder zweigt `la.abzweig` vom Band ab), Bikepark (`park.js`: eigenes Gelände bei z=130, Höhenfunktion `hoehe`, Sprungphysik, 45 s, 3 Minuten Pause), eigenes Fatbike (`reite`, `absteigen`), Aussehen (`OUTFIT`, `aussehen` in `figuren.js`, Reiter im Büro), Stoßzeit (`rushWeiter`), Auftragstausch per Doppeltipp. Die linke Wand ist bis zum Kauf des Ladens hoch (`linksAlt`) und danach niedrig.

**Neu in Fassung 5:**
- *Einrichten* (`einrichten.js`, Reiter im Büro, `einMalen`): `BOEDEN`, `WAENDE` je Raum (`w` Werkstatt, `f` Fabrik, `l` Laden), `DEKO` mit Bauanleitungen in `BAU`, Hund läuft über `laeufer`. Gespeichert unter `ein` im Spielstand. Jede Deko +2 % auf `lohn`, `fab`, `laden` (`wohl`).
- *Licht:* `stoff()` in `lib.js` ersetzt das teure Standard-Material: Himmelslicht nach Flächenrichtung, dunkler Fuß, heller Rand, Glanz, Innenlicht im Rechteck `LICHT.uRaum`. Keine weiteren Lichtquellen außer der Sonne. Tageszeiten in `ZEITEN`, Ablauf in `zeitWeiter` (320 s), Dinge mit eigenem Abendlicht in `nachtDinge`.
- *Flüssiger:* `fasenBox` (44 statt 300 Dreiecke), gröbere Körpernetze, `kacheln()` teilt ruhende Netze, `sammler()` fasst Bodenflächen zusammen, Geld im Flug und Kisteninhalte als Sammelnetz, Figuren außerhalb des Bildes ruhen, Kunden werden wiederverwendet (`F.vorrat`, `F.zurueck`), Sprechblasen teilen sich Bilder, Fortschrittsring zeichnet die Grafikkarte, Schattenbild passt genau auf den sichtbaren Ausschnitt (`schattenMass`), Wegsuche mit Halde, Schärfe in 4 Stufen (`GUETE`).
- Gemessen mit Software-Grafik (`messen.py`, `tempo.py`), Fassung 4 -> 5: Werkstatt 1.321k -> 513k Dreiecke und 793 -> 400 ms je Bild, Fabrik 669 -> 321 ms, Laden 608 -> 257 ms. Die Zeiten taugen nur als Vergleich, nicht als Vorhersage fürs Handy.
- Draußen neu: Wiese, Pflaster, Bäume, Blumen, Zaun, fahrende Autos. Der Kaktus steht etwas weiter links, die Pflanze neben der Ausfahrt etwas weiter vorn, das Werkstatt-Schild etwas weiter links.

**Technik:** `three` 0.188 (MIT), Schrift Baloo 2 (OFL), Skelett/Animationen/Häuser/Autos KayKit (CC0). Musik: „Snap Happy“ von Shane Ivers, https://www.silvermansound.com, CC BY 4.0 – **Namensnennung im Spielmenü muss bleiben**; Datei aus der freien Ausgabe, leiser gemacht und Ende gekürzt. Geräusche selbst erzeugt (`ton/machen.py`).

**Öffentlich:** https://kizentrale1984-boop.github.io/meine-apps/fatbike-werkstatt/ (Repository `meine-apps`, Ordner `fatbike-werkstatt`, GitHub Pages von `main`). Vollständige Quelle samt Tondateien und `data.json`: dort im Unterordner `quelle`. **GitHub ist die maßgebliche Quelle.** Vor dem Hochladen immer den neuesten Stand holen, weil auch andere Chats in das Repository schreiben.

**Dateien:** `src/lib.js` Bausteine · `figuren.js` · `dinge.js` Gegenstände und Maschinen · `spiel.js` Ablauf Werkstatt, Steuerung, Ausbauplan (PLAN) · `fabrik.js` Fließband · `laden.js` Laden · `park.js` Bikepark · `einrichten.js` Böden, Wände, Deko, Hund · `klang.js` · `seite.html` · `symbol.js` + `symbol.py` App-Symbol · `extract.py` erzeugt `src/data.json` aus den KayKit-Modellen · `ton/machen.py` erzeugt `ton/klang.mp3` und `src/klangzeiten.json` · `bauen.py` baut `app/index.html` (GitHub) und `out/index.html` (Claude-Artefakt) · `test.py` + `t1.py` spielen automatisch durch · `t11.py` prüft Einrichten · `messen.py`, `tempo.py` Leistung (brauchen `t8.py`).

**Neu bauen (im Ordner `quelle`):**
1. `npm i three@0.188.0 esbuild @fontsource/baloo-2` und `mkdir -p out`
2. `python3 bauen.py`
3. `app/index.html` nach `fatbike-werkstatt/index.html` kopieren, in `sw.js` die Nummer bei `CACHE` erhöhen, README anpassen, `app`, `out` und `node_modules` nicht hochladen.
`extract.py` braucht es nur für neue Modelle: vorher nach `dl/` klonen: github.com/KayKit-Game-Assets/ KayKit-Character-Pack-Adventures-1.0, KayKit-City-Builder-Bits-1.0, KayKit-Furniture-Bits-1.0.

Speicher im Browser: Schlüssel `fatbike-werkstatt-1`. Artefakt und GitHub-Fassung haben getrennte Spielstände.

**Geprüft:** automatischer Durchlauf aller 32 Ausbauten (ca. 37 Minuten Spielzeit), Einrichten mit Kaufen, Wechseln und Neustart, Spielstände der Fassungen 1, 3 und 4 laden weiter, Bikepark, Outfits, Musik/Menü, Offline-Betrieb, schmale Handys (360 px), Querformat, PC. Fassung 4 lief laut Rückmeldung flüssig auf dem Android-Handy. NICHT geprüft: Bildrate der Fassung 5 auf einem echten Handy.

**Wünsche des Nutzers:** Schwerpunkt auf Werkstatt, Fabrik und Laden, nicht auf dem Bikepark. Automatisches Losfahren mit dem Fatbike ist in Ordnung, Preise vorerst auch.
