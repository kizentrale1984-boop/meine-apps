# Quelle der Bauteil-Bilder (Teil 3)
Alle Bilder in `teil3/` sind eigene 3D-Modelle, gerendert mit Blender (`pip install bpy`, Version 5.3). Die Skripte erwarten den Arbeitsordner `/home/claude/render`.

Reihenfolge: `tex.py` (Aufdrucke, Platinen), `spr.py zellen`, `spr.py metall`, `spr.py bms`, `spr.py klein`, `halt2.py`, `spr.py fertig`, `r3.py` (kleine Teile), `r2.py .92 b` (Titelbild), zuletzt `export.py` (schreibt `teil3/`, die Tabelle `SPRITES` in `teil3.js` und die Liste in `sw.js`).

`teile.py` enthält die Modelle, `spr_lib.py` die gemeinsame Parallel-Kamera. Kamera nie ändern, ohne `EX` und `OB` in `teil3.js` anzupassen.
