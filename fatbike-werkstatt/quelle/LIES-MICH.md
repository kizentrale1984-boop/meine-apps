# Fatbike-Werkstatt – Stand 02.01.2027 (Fassung 3, `sw.js` v3)

**Zweck:** Handyspiel im Stil von „My Perfect Hotel“, Thema Fatbike-Werkstatt. Eigene Figuren und Grafiken, keine Werbung, kein Tracking, keine fremden Server.

**Bedienung:** Finger aufs Bild und ziehen (PC: Maus oder Pfeiltasten). Stehen bleiben = arbeiten, kassieren, freischalten. Menü oben rechts: Musik, Töne, Vibration, Neu anfangen, Quellenangaben.

**Stufe 1 Werkstatt:** Kunde annehmen -> Reifen/Akku holen -> reparieren -> Geld einsammeln. 7 Ausbauten (80 bis 700 €).
**Stufe 2 Fabrik (1.500 €, erst nach dem Mechaniker):** Fließband mit 8 Stationen: Rahmenbau, Lackiererei, Gabel & Lenker, Motor-Räder, Akkubau, Elektronik, Bremsen & Kette, Endkontrolle. Material von der Insel in die Kisten bringen. Jede Station erhöht den Verkaufswert (60 bis 800 €). Dazu 2. Mechaniker, 2 Lageristen, 6 Teile tragen, schneller laufen, schnelles Band. Neben einer Station stehen = arbeitet schneller.

**Neu in Fassung 3:** Aufträge (`AUF`, `auftragNeu`), Büro mit 4 Verbesserungen zu je 10 Stufen (`BUE`), Goldkunden (dreifacher Lohn), Einnahmen in der Pause (`rueckkehr`, höchstens 60 Minuten), Kameraschwenk zu neuen Feldern, Staub, Herzen, Vibration, Meldung statt ewigem Laden ohne 3D, zweite Sparstufe für langsame Handys (kleinere Schattenkarte).

**Technik:** `three` 0.188 (MIT), Schrift Baloo 2 (OFL), Skelett/Animationen/Häuser/Autos KayKit (CC0). Musik: „Snap Happy“ von Shane Ivers, https://www.silvermansound.com, CC BY 4.0 – **Namensnennung im Spielmenü muss bleiben**; Datei aus der freien Ausgabe, leiser gemacht und Ende gekürzt. Geräusche selbst erzeugt (`ton/machen.py`).

**Öffentlich:** https://kizentrale1984-boop.github.io/meine-apps/fatbike-werkstatt/ (Repository `meine-apps`, Ordner `fatbike-werkstatt`, GitHub Pages von `main`). Vollständige Quelle samt Tondateien und `data.json`: dort im Unterordner `quelle`. **GitHub ist die maßgebliche Quelle.** Vor dem Hochladen immer den neuesten Stand holen, weil auch andere Chats in das Repository schreiben.

**Dateien:** `src/lib.js` Bausteine · `figuren.js` · `dinge.js` Gegenstände und Maschinen · `spiel.js` Ablauf Werkstatt, Steuerung, Ausbauplan (PLAN) · `fabrik.js` Fließband · `klang.js` · `seite.html` · `symbol.js` + `symbol.py` App-Symbol · `extract.py` erzeugt `src/data.json` aus den KayKit-Modellen · `ton/machen.py` erzeugt `ton/klang.mp3` und `src/klangzeiten.json` · `bauen.py` baut `app/index.html` (GitHub) und `out/index.html` (Claude-Artefakt) · `test.py` + `t1.py` spielen automatisch durch.

**Neu bauen (im Ordner `quelle`):**
1. `npm i three@0.188.0 esbuild @fontsource/baloo-2` und `mkdir -p out`
2. `python3 bauen.py`
3. `app/index.html` nach `fatbike-werkstatt/index.html` kopieren, in `sw.js` die Nummer bei `CACHE` erhöhen, README anpassen, `app`, `out` und `node_modules` nicht hochladen.
`extract.py` braucht es nur für neue Modelle: vorher nach `dl/` klonen: github.com/KayKit-Game-Assets/ KayKit-Character-Pack-Adventures-1.0, KayKit-City-Builder-Bits-1.0, KayKit-Furniture-Bits-1.0.

Speicher im Browser: Schlüssel `fatbike-werkstatt-1`. Artefakt und GitHub-Fassung haben getrennte Spielstände.

**Geprüft:** automatischer Durchlauf aller 21 Ausbauten (ca. 22 Minuten Spielzeit, danach Büro-Stufen und Aufträge), Spielstände der älteren Fassungen laden weiter, Musik/Menü, Neustart, Offline-Betrieb. Fassung 1 lief auf einem Android-Handy flüssig. NICHT geprüft: Bildrate der Fabrik auf einem echten Handy.

**Offen:** Rückmeldung vom Handy zu Fabrik, Farben und Tönen.
