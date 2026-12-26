from figuren import *
was = sys.argv[1]; pr = int(sys.argv[2]); sk = int(sys.argv[3])
if was == 'gloria':
    for p in sys.argv[4:]:
        neu(980, 980, pr, True, sk); g = gloria(p); g.rotation_euler = (0, 0, math.radians(0 if p in ('jubel', 'schreck', 'reich') else 8)); licht_figur()
        if p == 'reich':
            from buehne import taler
            taler((0, -1.16, 1.38), .92, (math.radians(-6), 0, 0), .05); umgebung(staerke=.45)
        kamera((0, -16, 3.0), (.12, 0, 2.42), 104); rendern(f's_gloria_{p}.png')
else:
    for a in NAMEN:
        neu(360, 520, pr, True, sk); figur(a, (0, 0, 0), math.radians(16)); licht_figur(.55); umgebung(staerke=.5)
        kamera((0, -15, 5.1), (0.06, 0, 1.12), 136); rendern(f's_{a}.png')
