from buehne import *
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
PX = 260                                                     # Bildpunkte je Einheit
def setzen(zeilen, g, steig, x0=-3.6, z1=2.9, breite=8.6, hoehe=4.4):
    """Schrift rastern: Buchstaben einzeln, jeder etwas höher. Ergebnis: Abstandsfeld und Grundlinie je Buchstabe"""
    f = ImageFont.truetype(SHRIK, int(g*PX)); im = Image.new('L', (int(breite*PX), int(hoehe*PX)), 0); d = ImageDraw.Draw(im); buch = []
    for wort, x, z in zeilen:
        for i, b in enumerate(wort):
            px = (x-x0)*PX+f.getlength(wort[:i+1])-f.getlength(b)+i*.018*g*PX; pz = (z1-(z+steig*i))*PX
            d.text((px, pz), b, font=f, fill=255, anchor='ls'); buch.append((px/PX+x0, (px+f.getlength(b))/PX+x0, z+steig*i, z))
    a = np.asarray(im) > 127; s = (nd.distance_transform_edt(~a)-nd.distance_transform_edt(a))/PX
    def feld(x, z): return nd.map_coordinates(s, [(z1-z)*PX, (x-x0)*PX], order=1, mode='nearest').astype(np.float32)
    return feld, buch
if __name__ == '__main__':
    pr = int(sys.argv[1]) if len(sys.argv) > 1 else 24; sk = int(sys.argv[2]) if len(sys.argv) > 2 else 60
    neu(1240, 700, pr, True, sk); umgebung(staerke=.75, oben=(1.9, 1.5, 1.1), mitte=(.75, .40, .55), unten=(.35, .12, .30))
    feld, buch = setzen([('Taler-', -2.95, .74), ('Treppe', -2.35, -.78)], 1.62, .07)
    def lage(off, tief, y, k): return lambda p: smax(feld(p[:, 0], p[:, 2])-off, np.abs(p[:, 1]-y)-tief, k)
    hell, mittel, tief_ = (np.array(srgb(c)) for c in ('#FFF3A8', '#FFC836', '#FF8A00'))
    def verl(v):
        z = v[:, 2].copy(); grund = np.zeros(len(v)); best = np.full(len(v), 9.)
        for a, b, g_, zz in buch:
            m = (v[:, 0] >= a-.05) & (v[:, 0] <= b+.05) & (np.abs(z-g_-.45) < best); best[m] = np.abs(z-g_-.45)[m]; grund[m] = g_
        t = np.clip((z-grund+.05)/1.15, 0, 1)[:, None]; return np.where(t < .5, tief_+(mittel-tief_)*t*2, mittel+(hell-mittel)*(t*2-1))
    gold = material('gold', attribut='f', metall=.7, rau=.2, lack=.6, lackrau=.05); n, l, b = knoten(gold)
    l.new(b.inputs['Base Color'].links[0].from_socket, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .38
    B = [(-3.5, 4.6), (-.42, .45), (-1.5, 2.8)]
    netz('vorn', lage(0, .13, -.20, .13), B, .021, gold, verl)
    netz('rot', lage(.075, .16, .06, .06), B, .024, material('rot', '#D3125F', rau=.22, lack=.9))
    netz('dunkel', lage(.135, .10, .26, .05), B, .024, material('dunkel', '#24084A', rau=.9, spec=0))
    flaeche((-3, -6, 5), (0, 0, .3), 420, (1, .93, .85), 3); flaeche((4, -5, -2), (0, 0, .3), 160, (1, .55, .75), 3); flaeche((0, -4, 7), (0, 0, .5), 260, (1, .9, .7), 6, .8)
    kamera((-1.0, -16, -1.4), (.44, 0, .62), 68); rendern('logo.png')
