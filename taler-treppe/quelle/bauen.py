#!/usr/bin/env python3
"""Baut aus den Einzelteilen in diesem Ordner die fertige index.html (alles in einer Datei).
Aufruf: python3 quelle/bauen.py"""
import base64, glob, json, os, re
Q = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(Q, '..', 'index.html')
lies = lambda n: open(os.path.join(Q, n), encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
stil = '@font-face{font-family:Lilita;font-display:block;src:url(data:font/woff2;base64,' + b64(os.path.join(Q, 'lilita-one.woff2')) + ') format("woff2")}\n' + lies('stil.css')
bilder = {os.path.basename(p)[:-5]: b64(p) for p in sorted(glob.glob(os.path.join(Q, 'bilder', '*.webp')))}
daten = 'const STUFEN=' + lies('bilder/stufen.json').strip() + ';\nconst GLORIA=' + lies('bilder/gloria.json').strip() + ';\nconst BILDER={' + ',\n'.join(f'{json.dumps(k)}:"{v}"' for k, v in bilder.items()) + '};'
seite = lies('vorlage.html')
for marke, inhalt in (('/*STIL*/', stil), ('/*DATEN*/', daten), ('/*FRAGEN*/', lies('fragen.js')), ('/*RAETSEL*/', lies('bilder.js')), ('/*SPRUECHE*/', lies('sprueche.js')), ('/*KERN*/', lies('kern.js')), ('/*TON*/', lies('ton.js')), ('/*BUEHNE*/', lies('buehne.js')), ('/*SPIEL*/', lies('spiel.js'))):
    assert seite.count(marke) == 1, marke
    seite = seite.replace(marke, inhalt)
open(ZIEL, 'w', encoding='utf-8').write(seite)
print(f'index.html: {len(seite.encode())/1e6:.2f} MB, {len(bilder)} Bilder')
