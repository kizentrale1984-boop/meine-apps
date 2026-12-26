"""Sechs Spielfiguren im Stil lackierter Holzkegel. Blick nach -y, Boden bei z=0, Höhe etwa 1,9."""
from gloria import *

NAMEN = ['fuchs', 'frosch', 'pinguin', 'loewe', 'schwein', 'hase']
GRUND = dict(fuchs='#FF6A13', frosch='#35C23F', pinguin='#1F6BFF', loewe='#FFB914', schwein='#FF6FA8', hase='#EDE8FA')

def figur(art, ort=(0, 0, 0), drehung=0, skala=1.0):
    t = []; g = np.array(srgb(GRUND[art])); weiss = np.array(srgb('#FBF6FF'))
    lack = lambda n, f, **k: material(n, f, rau=.32, lack=.55, lackrau=.08, streu=.10, streufarbe=(.9, .45, .35), **k)
    haut = lack('haut', (1, 1, 1), attribut='f'); schwarz = material('schwarz', (.006, .004, .012), rau=.12, lack=1, lackrau=.02)
    gold = material('gold', (1, .70, .24), metall=1, rau=.2); licht = material('licht', (1, 1, 1), leuchten=5)
    K = (0, 0, 1.40); R = .43
    # Kegelkörper
    def koerper(p):
        r = np.hypot(p[:, 0], p[:, 1]); z = p[:, 2]
        d = smin(smax(r-(.50-.30*stufe(.02, 1.05, z)), z-1.05, .08), kugel(p, (0, 0, .30), .47), .12)
        d = smax(d, -z, .05); return smin(d, ellipsoid(p, K, (R*1.04, R, R*.98)), .035)
    def farbe(v):
        x, y, z = v[:, 0], v[:, 1], v[:, 2]; c = np.tile(g, (len(v), 1)); vorn = (y < 0)
        bauch = (1-stufe(.94, 1.04, np.sqrt((x/.27)**2+((z-.46)/.36)**2)))*vorn
        gesicht = np.zeros(len(v))
        if art == 'fuchs':
            gesicht = (1-stufe(-.02, .02, z-(1.31+.62*np.abs(x)**1.25)))*vorn*(z > 1.0)*(y < -.08)
        if art == 'pinguin':
            gesicht = np.maximum.reduce([1-stufe(.95, 1.05, np.hypot((x-s*.145)/.19, (z-1.42)/.25)) for s in (-1, 1)]+[1-stufe(.95, 1.05, np.hypot(x/.27, (z-1.27)/.17))])*vorn
        if art == 'frosch': gesicht = (1-stufe(-.015, .015, z-(1.27+.10*(x/.4)**2)))*vorn*(z > 1.05)
        if art == 'loewe': gesicht = (1-stufe(.95, 1.05, np.hypot(x/.20, (z-1.255)/.13)))*vorn
        hell = weiss if art not in ('frosch', 'loewe', 'schwein', 'hase') else {'frosch': np.array(srgb('#D8F56A')), 'loewe': np.array(srgb('#FFF0C2')), 'schwein': np.array(srgb('#FFC4DA')), 'hase': np.array(srgb('#FF9CC4'))}[art]
        m = np.maximum(bauch if art != 'hase' else bauch*.0, gesicht)[:, None]; c = c+(hell-c)*m
        wange = sum(np.exp(-(((x-s*.27)/.075)**2+((z-1.285)/.055)**2)) for s in (-1, 1))*vorn*.7
        return c+(np.array(srgb('#FF3F6E'))-c)*np.clip(wange, 0, 1)[:, None]*(.9 if art != 'schwein' else 1)
    t.append(netz('kegel', koerper, [(-.6, .6), (-.6, .6), (-.04, 1.92)], .017, haut, farbe))
    t.append(drehkoerper('kragen', [(.235, .955), (.275, .965), (.295, .99), (.295, 1.015), (.275, 1.04), (.235, 1.05)], gold, 64))
    t.append(drehkoerper('fuss', [(.40, 0), (.505, 0), (.525, .02), (.525, .055), (.505, .075), (.44, .08)], gold, 80))
    # Augen
    if art == 'frosch':
        w = lack('w', '#FFFFFF'); gr = lack('gr', GRUND[art])
        for s in (-1, 1):
            t += [kugelobj('lid', (s*.215, -.06, 1.80), .165, gr), kugelobj('w', (s*.215, -.125, 1.81), .135, w), kugelobj('p', (s*.205, -.215, 1.815), (.075, .06, .085), schwarz), kugelobj('g', (s*.205+.03, -.275, 1.85), (.024, .008, .024), licht, 16)]
    else:
        for s in (-1, 1):
            t += [kugelobj('p', (s*.155, -.385, 1.455), (.062, .045, .083), schwarz), kugelobj('g', (s*.155+.022, -.427, 1.49), (.021, .008, .024), licht, 16)]
    rosa = lack('rosa', '#FF8FB4'); dunkel = lack('dunkel', '#3A1A12')
    def ohr(s, x, z, h, b, mat, innen, neig=.35, spitz=1.0, tiefe=.09, y=0):
        f = lambda p: (lambda q: smax(np.sqrt((q[:, 0]/b)**2+(q[:, 1]/tiefe)**2)-np.clip(1-(q[:, 2]/h)**spitz, .02, 1), -q[:, 2]-.08, .03)*min(b, tiefe))(drehen(p, 'Y', s*neig, (0, 0, 0)))
        a = netz('ohr', f, [(-.45, .45), (-.2, .2), (-.12, h+.1)], .014, mat); i = netz('innen', lambda p: (lambda q: smax(np.sqrt((q[:, 0]/(b*.62))**2+(q[:, 1]/(tiefe*.8))**2)-np.clip(1-((q[:, 2]+.02)/(h*.78))**spitz, .02, 1), -q[:, 2]-.05, .02)*min(b, tiefe))(drehen(p, 'Y', s*neig, (0, 0, 0))), [(-.45, .45), (-.2, .2), (-.12, h+.1)], .014, innen)
        for o, dy in ((a, 0), (i, -.045)): o.matrix_world = Matrix.Translation((s*x, y+dy, z)) @ o.matrix_world
        return [a, i]
    def laecheln(b=.10, z=1.27, y=-.42, tief=.045, mat=schwarz): return faden('mund', [(-b, y+.03, z+tief, .5), (-b*.5, y, z+.008, 1), (0, y-.006, z, 1), (b*.5, y, z+.008, 1), (b, y+.03, z+tief, .5)], mat, .013)
    if art == 'fuchs':
        o = lack('o', GRUND[art])
        for s in (-1, 1): t += ohr(s, .25, 1.66, .42, .17, o, dunkel, .30, 1.15)
        t.append(netz('schnauze', lambda p: schlauch(p, [(0, -.30, 1.30, .155), (0, -.46, 1.28, .10), (0, -.56, 1.285, .055)], 24), [(-.25, .25), (-.7, -.1), (1.05, 1.55)], .012, lack('w', '#FBF6FF')))
        t.append(kugelobj('nase', (0, -.605, 1.31), (.055, .045, .042), schwarz)); t.append(laecheln(.075, 1.205, -.44, .03))
        t.append(netz('schwanz', lambda p: schlauch(p, [(.20, .34, .20, .07), (.50, .42, .28, .15), (.66, .40, .58, .185), (.60, .36, .92, .03)], 30), [(0, 1), (0, .8), (-.05, 1.2)], .017, lack('s', (1, 1, 1), attribut='f'), lambda v: g+(weiss-g)*stufe(.66, .72, v[:, 2:3]+.03*np.sin(v[:, 0:1]*40))))
    if art == 'frosch':
        t.append(faden('mund', [(-.27, -.315, 1.335, .6), (-.15, -.40, 1.275, 1), (0, -.425, 1.26, 1), (.15, -.40, 1.275, 1), (.27, -.315, 1.335, .6)], dunkel, .015))
        for s in (-1, 1): t.append(kugelobj('n', (s*.045, -.425, 1.40), (.013, .01, .010), dunkel, 16))
    if art == 'pinguin':
        orange = lack('or', '#FF8A00')
        t.append(netz('schnabel', lambda p: schlauch(np.stack([p[:, 0]/1.5, p[:, 1], p[:, 2]], 1), [(0, -.38, 1.335, .062), (0, -.48, 1.325, .042), (0, -.55, 1.31, .012)], 30), [(-.2, .2), (-.65, -.25), (1.2, 1.45)], .008, orange))
        b = lack('b', GRUND[art])
        for s in (-1, 1):
            o = netz('flosse', lambda p: ellipsoid(drehen(p, 'Y', -s*.42), (0, 0, -.22), (.085, .15, .27)), [(-.4, .4), (-.25, .25), (-.6, .15)], .014, b); o.matrix_world = Matrix.Translation((s*.33, 0, .90)) @ o.matrix_world; t.append(o)
        t.append(netz('tolle', lambda p: schlauch(p, [(0, 0, 1.78, .07), (.05, -.05, 1.92, .045), (.14, -.04, 1.98, .01)], 16), [(-.2, .3), (-.2, .2), (1.65, 2.05)], .01, b))
    if art == 'loewe':
        ma = lack('ma', '#C8480E'); n = 15
        for reihe, (r, l_, y, br) in enumerate(((.33, .33, .10, .115), (.30, .24, -.04, .10))):
            for i in range(n):
                w = 2*math.pi*(i+.5*reihe)/n; d = (math.sin(w), .12, math.cos(w))
                t.append(feder('m', (d[0]*r, y, 1.40+d[2]*r), d, (0, -1, 0), l_, br, ma, .065, -.12, 0, .72))
        ge = lack('ge', GRUND[art])
        for s in (-1, 1): t += [kugelobj('ohr', (s*.31, -.05, 1.76), (.115, .07, .115), ge), kugelobj('i', (s*.31, -.105, 1.755), (.07, .035, .07), rosa)]
        t.append(kugelobj('sch', (0, -.40, 1.27), (.125, .085, .085), lack('cr', '#FFF0C2'))); t.append(kugelobj('nase', (0, -.475, 1.325), (.052, .035, .035), dunkel)); t.append(laecheln(.075, 1.235, -.487, .022, dunkel))
    if art == 'schwein':
        p_ = lack('p', GRUND[art]); d = lack('d', '#B8326A')
        t.append(netz('ruessel', lambda p: smax(np.hypot(p[:, 0]/1.22, p[:, 2]-1.315)-.112, np.abs(p[:, 1]+.42)-.075, .04), [(-.25, .25), (-.6, -.3), (1.1, 1.5)], .010, lack('r', '#FF9CC4')))
        for s in (-1, 1):
            t.append(kugelobj('l', (s*.052, -.497, 1.318), (.021, .012, .034), d, 20)); t += ohr(s, .27, 1.68, .27, .15, p_, rosa, .55, 1.4)
        t.append(laecheln(.07, 1.155, -.375, .022, d))
        t.append(quader('schlitz', (.20, .045, .03), (0, 0, 1.815), d, .012))
        m = drehkoerper('taler', [(0, .022), (.13, .022), (.14, .032), (.165, .032), (.175, .02), (.175, -.02), (.165, -.032), (0, -.032)], gold, 64); m.matrix_world = Matrix.Translation((0, 0, 1.93)) @ Matrix.Rotation(math.pi/2, 4, 'X') @ m.matrix_world; t.append(m)
    if art == 'hase':
        w = lack('w', GRUND[art])
        for s in (-1, 1): t += ohr(s, .16, 1.70, .70, .125, w, rosa, .16, 3.2, .075)
        for s in (-1, 1): t.append(kugelobj('backe', (s*.062, -.415, 1.285), (.075, .055, .058), lack('b', '#FFFFFF')))
        t.append(kugelobj('nase', (0, -.468, 1.335), (.036, .028, .026), rosa)); t.append(quader('zahn', (.062, .02, .075), (0, -.435, 1.215), lack('z', '#FFFFFF'), .012))
        t.append(kugelobj('puschel', (.0, .50, .32), .15, w))
    return gruppe('figur_'+art, t, ort, (0, 0, drehung), skala)

if __name__ == '__main__':
    s = neu(1080, 460, int(sys.argv[1]) if len(sys.argv) > 1 else 24); umgebung(staerke=.45); licht_figur(.55)
    for i, a in enumerate(NAMEN): figur(a, ((i-2.5)*1.45, 0, 0), math.radians(14))
    boden = material('boden', '#2A1457', rau=.18, lack=.4); bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); bpy.context.object.data.materials.append(boden)
    kamera((0, -15, 3.4), (0, 0, .98), 60); rendern('figuren.png')
