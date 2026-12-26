#!/bin/bash
# Berechnet alle 3D-Bilder neu (auf einem normalen Rechner ohne Grafikkarte etwa zwei Stunden).
# Vorher einmal: pip install bpy numpy scipy scikit-image pillow
# Aufruf in einem leeren Ordner: bash .../quelle/3d/alles.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"; export PYTHONPATH="$D"; mkdir -p schrift; cp "$D"/schrift/*.ttf schrift/
P=python3
$P "$D/logo.py" 48 100
$P "$D/sprites.py" gloria 48 100 frage jubel frech schreck denkt reich frage_auf frage_zu frech_auf frech_zu denkt_zu
$P "$D/sprites.py" figuren 48 100
$P "$D/muenzen.py" 40 100
$P "$D/muenzen.py" 40 100 karten
$P "$D/schatz.py" 40 100 symbol
$P "$D/schatz.py" 40 100 0,1,2,3,4,5
for t in theater winter dschungel weltraum; do
  $P "$D/buehne.py" start $t 40 100
  $P "$D/buehne.py" spiel $t 30 100
  $P "$D/buehne.py" start $t 40 100 zu
done
$P "$D/packen.py"
