"""Schatzkammer: Truhe mit immer mehr Talern (Stufe 0 bis 5) und das App-Symbol."""
from buehne import *

def kleiner_taler(mats):
    """Einfache Münze als ein Netz, damit hunderte davon in die Szene passen"""
    gold, hell = mats; n = 48
    o = drehkoerper('taler', [(0, .055), (.76, .055), (.79, .085), (.93, .095), (1, .07), (1, -.07), (.93, -.095), (.79, -.085), (.76, -.055), (0, -.055)], gold, n)
    for s in (1, -1):
        st = stern((0, 0, 0), .52, hell); st.location = (0, 0, .055*s); st.rotation_euler = (0 if s > 0 else math.pi, 0, 0); st.scale = (1, 1, 1.3); bpy.context.view_layer.update()
        me = st.data; me.transform(st.matrix_world); m0 = len(o.data.materials); 
        if hell.name not in [x.name for x in o.data.materials]: o.data.materials.append(hell)
        k = bpy.data.objects.new('x', me); bpy.context.collection.objects.link(k)
        bpy.ops.object.select_all(action='DESELECT'); k.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); bpy.data.objects.remove(st) if st.name in bpy.data.objects else None
    return o

def truhe(M):
    holz, gold, dunkel = M; t = []
    b, d, h = 3.1, 2.0, 1.25
    t.append(quader('boden', (b, d, .14), (0, 0, .20), holz, .03))
    for s in (-1, 1): t.append(quader('seite', (.16, d, h), (s*(b/2-.08), 0, .20+h/2), holz, .03))
    t.append(quader('hinten', (b, .16, h), (0, d/2-.08, .20+h/2), holz, .03)); t.append(quader('vorn', (b, .16, h), (0, -d/2+.08, .20+h/2), holz, .03))
    for x in (-b/2+.02, -b*.18, b*.18, b/2-.02): t.append(quader('band', (.20, d+.10, h+.06), (x, 0, .20+h/2), gold, .02) if abs(x) > b*.4 else quader('band', (.18, .06, h+.04), (x, -d/2-.01, .20+h/2), gold, .02))
    t.append(quader('kante', (b+.10, .10, .12), (0, -d/2, .20+h), gold, .03)); t.append(quader('kante', (b+.10, .10, .12), (0, -d/2, .24), gold, .03))
    for s in (-1, 1): t.append(quader('kante', (.12, d+.12, .12), (s*b/2, 0, .20+h), gold, .03))
    for x in (-b/2, b/2):
        for y in (-d/2, d/2): t.append(kugelobj('fuss', (x*.97, y*.95, .10), (.17, .17, .13), gold, 24))
    # offener Deckel: halbe Tonne, nach hinten geklappt
    w = np.linspace(0, math.pi, 28); v = []; f = []
    for x in (-b/2, b/2):
        for r in (d/2, d/2-.16): v += [(x, math.cos(a)*r, math.sin(a)*r*.80) for a in w]
    k = len(w); ix = lambda s, r, j: s*2*k+r*k+j
    for j in range(k-1): f += [[ix(0, 0, j), ix(1, 0, j), ix(1, 0, j+1), ix(0, 0, j+1)], [ix(0, 1, j+1), ix(1, 1, j+1), ix(1, 1, j), ix(0, 1, j)], [ix(0, 0, j+1), ix(0, 1, j+1), ix(0, 1, j), ix(0, 0, j)], [ix(1, 0, j), ix(1, 1, j), ix(1, 1, j+1), ix(1, 0, j+1)]]
    D = [netz_roh('deckel', np.array(v), np.array(f), holz)]
    for x in (-b/2+.02, -b*.18, b*.18, b/2-.02):
        vv = [(x+s*.10, math.cos(a)*(d/2+.03), math.sin(a)*(d/2+.03)*.80) for s in (-1, 1) for a in w]; ff = [[j, k+j, k+j+1, j+1] for j in range(k-1)]
        q = netz_roh('band', np.array(vv), np.array(ff), gold); m_ = q.modifiers.new('s', 'SOLIDIFY'); m_.thickness = .05; D.append(q)
    for s in (-1, 1):                                       # Seitenwände des Deckels
        vv = [(s*(b/2-.08), 0, 0)]+[(s*(b/2-.08), math.cos(a)*(d/2-.02), math.sin(a)*(d/2-.02)*.80) for a in w]; D.append(netz_roh('wand', np.array(vv), np.array([[0, j+1, j+2] for j in range(k-1)]), holz, glatt=False))
    bpy.context.view_layer.update(); m = Matrix.Translation((0, d/2, .20+h+.04)) @ Matrix.Rotation(math.radians(-112), 4, 'X') @ Matrix.Translation((0, -d/2, 0))
    for o in D: o.matrix_world = m @ o.matrix_world
    # Schloss
    t.append(quader('schloss', (.46, .10, .50), (0, -d/2-.05, .20+h-.20), gold, .05)); t.append(kugelobj('loch', (0, -d/2-.10, .20+h-.16), (.06, .03, .06), dunkel, 20)); t.append(quader('loch', (.05, .04, .16), (0, -d/2-.10, .20+h-.27), dunkel, .01))
    return t+D

def schatz(stufe):
    gold = material('mg', (1, .56, .11), metall=1, rau=.26); hell = material('mh', (1, .70, .22), metall=1, rau=.18)
    M = (material('holz', '#5A1690', rau=.35, lack=.7, lackrau=.08), material('beschlag', (1, .62, .15), metall=1, rau=.22), material('schwarz', (.01, .005, .02), rau=.5))
    rauschen(M[0], 5, (1, 6, 6), .12, .02, 4); truhe(M)
    rng = np.random.default_rng(7+stufe); T = kleiner_taler((gold, hell)); T.location = (0, 0, -50)
    def lege(x, y, z, kipp, r=.21):
        o = bpy.data.objects.new('t', T.data); bpy.context.collection.objects.link(o); a = rng.uniform(0, 2*math.pi)
        o.location = (x, y, z); o.rotation_euler = (kipp*math.cos(a), kipp*math.sin(a), rng.uniform(0, 6.28)); o.scale = (r,)*3
    def huegel(name, f, rad, z0):
        n = 60; v = [(rad[0]*r*math.cos(a), rad[1]*r*math.sin(a), z0+f(r)) for r in np.linspace(0, 1, 16) for a in np.linspace(0, 2*math.pi, n, endpoint=False)]
        k = [[i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j] for i in range(15) for j in range(n)]; return netz_roh(name, np.array(v), np.array(k), gold)
    # In der Truhe
    fuell = [0, .30, .78, 1.12, 1.25, 1.25][stufe]; kuppe = [0, .10, .22, .55, .95, 1.15][stufe]
    if stufe:
        g = lambda r: kuppe*(1-r**1.8)
        huegel('berg', lambda r: g(r)-.10, (1.36, .82), .26+fuell)
        for _ in range([0, 90, 170, 260, 330, 380][stufe]):
            r = math.sqrt(rng.uniform(0, 1)); a = rng.uniform(0, 2*math.pi); lege(1.34*r*math.cos(a), .80*r*math.sin(a), .26+fuell+g(r)-.05+rng.uniform(0, .07), rng.uniform(.05, .65))
    # Davor und daneben
    for hx, hy, rx, ry, hh, n_, ab in ((-1.95, -1.25, .85, .60, .42, 80, 3), (1.95, -1.15, .90, .62, .50, 90, 4), (0, -1.75, 1.7, .62, .52, 170, 4), (-2.9, -.4, 1.1, .9, .95, 170, 5), (2.95, -.35, 1.1, .9, 1.05, 180, 5), (-1.6, -2.2, 1.5, .7, .55, 140, 5), (1.7, -2.2, 1.5, .7, .55, 140, 5)):
        if stufe < ab: continue
        b0 = len(bpy.data.objects); o = huegel('haufen', lambda r: hh*(1-r**1.5)-.10, (rx, ry), .0); o.location = (hx, hy, 0)
        for _ in range(n_):
            r = math.sqrt(rng.uniform(0, 1.15)); a = rng.uniform(0, 2*math.pi); lege(hx+rx*r*math.cos(a), hy+ry*r*math.sin(a), max(.03, hh*(1-min(1, r)**1.5)-.03)+rng.uniform(0, .05), rng.uniform(.05, .6))
    for _ in range([0, 5, 14, 26, 34, 44][stufe]): lege(rng.uniform(-3.4, 3.4), rng.uniform(-2.9, -1.2), .02, rng.uniform(0, .06))
    if stufe == 0: lege(1.5, -1.9, .02, .02); 
    flaeche((-4, -6, 6.5), (0, 0, 1), 760, (1, .90, .80), 3); flaeche((5, -4, 3), (0, 0, 1), 260, (.75, .55, 1), 3); flaeche((-4.5, 3.5, 4.5), (0, 0, 1.4), 700, (1, .30, .62), 2, 3); flaeche((4.5, 3.5, 5), (0, 0, 1.4), 700, (.40, .50, 1), 2, 3)
    umgebung(staerke=.62, oben=(2.0, 1.5, 1.0), mitte=(.75, .45, .55), unten=(.30, .13, .28))

if __name__ == '__main__':
    pr, sk = int(sys.argv[1]), int(sys.argv[2])
    if sys.argv[3] == 'symbol':
        for ziel, ab in (('symbol', 9.4), ('symbol_maske', 12.0)):
            neu(640, 640, pr, False, sk); umgebung(staerke=.42); g = gloria('gruss', False, schnabel=.40); g.rotation_euler = (0, 0, math.radians(6)); licht_figur(.55)
            M_ = Vector((.0, 2.4, 2.75)); taler(M_, 2.25, (0, 0, 0), .10, None)
            ring = material('ring', '#A3125F', rau=.25, lack=.6); warm = material('warm', (1, 1, 1), leuchten=6, leuchtfarbe='#FFB040'); R = 2.72
            o = drehkoerper('ring', [(R-.30, 0), (R-.30, .2), (R-.22, .28), (R+.22, .28), (R+.30, .2), (R+.30, 0)], ring, 140); lp = lampen([(R*math.cos(a), R*math.sin(a), .34) for a in np.linspace(0, 2*math.pi, 28, endpoint=False)], .135, warm)
            bpy.context.view_layer.update()
            for q in (o, lp): q.matrix_world = Matrix.Translation(M_+Vector((0, .5, 0))) @ Matrix.Rotation(math.pi/2, 4, 'X') @ q.matrix_world
            samt = material('samt', '#4A169C', rau=.8, sheen=.6, sheenfarbe='#B06BFF', spec=.15); vorhang(-9, 9, 5.5, 12, samt, z0=-6)
            flaeche((0, -9, 10), (0, 5, 3), 420, (.85, .65, 1), 5); flaeche((0, -8, 3), M_, 150, (1, .82, .6), 4)
            kamera((0, -ab, 3.05), (.10, 0, 2.98), 78); rendern(f'{ziel}.png'); gluehen(f'{ziel}.png', f'{ziel}_g.png', .5)
    else:
        for st_ in map(int, sys.argv[3].split(',')):
            neu(960, 720, pr, True, sk); schatz(st_); kamera((0, -13, 5.6), (0, -.15, 1.42), 56); rendern(f'schatz_{st_}.png')
