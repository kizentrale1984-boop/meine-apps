from buehne import *
pr, sk = int(sys.argv[1]), int(sys.argv[2])
def szene(b=300):
    neu(b, b, pr, True, sk); umgebung(staerke=.8, oben=(2.2, 1.7, 1.2), mitte=(.7, .42, .55), unten=(.30, .12, .30))
    flaeche((-3, -5, 4), (0, 0, 0), 230, (1, .93, .82), 2.5); flaeche((3.5, -3, -2), (0, 0, 0), 90, (1, .6, .8), 2); kamera((0, -11, .6), (0, 0, 0), 178)
def relief(name, f2, mat, tief=.07, um=.9):
    """Flaches Relief aus einer 2D-Abstandsfunktion"""
    return netz(name, lambda p: smax(f2(p[:, 0], p[:, 1]), np.abs(p[:, 2]-.12)-tief, .035), [(-um, um), (-um, um), (0, .26)], .010, mat)
kr = lambda x, y, cx, cy, r: np.hypot(x-cx, y-cy)-r
def st(x, y, ax, ay, bx, by, r):
    h = np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2), 0, 1); return np.hypot(x-ax-h*(bx-ax), y-ay-h*(by-ay))-r
def person(x, y, cx, cy, g): return np.minimum(kr(x, y, cx, cy+.30*g, .20*g), smax(np.hypot((x-cx)/1.0, (y-cy+.34*g)/1.25)-.36*g, -(y-cy+.34*g), .05))
def publikum(x, y): return np.minimum(person(x, y, 0, .02, 1.0), np.minimum(person(x, y, -.46, -.03, .74), person(x, y, .46, -.03, .74)))
def kasten(x, y, cx, cy, w, h, r, dreh=0):
    c, s = math.cos(dreh), math.sin(dreh); u, v = (x-cx)*c+(y-cy)*s, -(x-cx)*s+(y-cy)*c
    a, b = np.abs(u)-w+r, np.abs(v)-h+r; return np.hypot(np.maximum(a, 0), np.maximum(b, 0))+np.minimum(np.maximum(a, b), 0)-r
def telefon(x, y):
    c, s = math.cos(.70), math.sin(.70); u, v = x*c+y*s, -x*s+y*c; v = v+.10
    r = np.hypot(u, v+.55); bogen = np.maximum(np.abs(r-.74)-.105, -(v+.02)); d = bogen
    for k in (-1, 1): d = smin(d, kasten(u, v, k*.475, -.13, .185, .205, .07, k*.22), .035)
    return d
jobs = sys.argv[3:] or ['abc', 'joker', 'dreh']
if 'abc' in jobs:
    for b in 'ABCD':
        szene(220); o = taler((0, 0, 0), .98, (math.radians(0), 0, 0), 0, None)
        g = material('buch', '#5B1590', rau=.25, lack=.8, metall=.2); t = text(b, (0, -.13, 0), (math.pi/2, 0, 0), 1.28, g, LILITA, .06, .03); rendern(f'm_{b}.png')
if 'joker' in jobs:
    for n_, f2 in (('publikum', publikum), ('telefon', telefon), ('halb', None)):
        szene(300); gold = material('g', (1, .64, .16), metall=1, rau=.2); email = material('e', '#4A1BA8', rau=.2, lack=1, lackrau=.03, metall=.3)
        t = [drehkoerper('rand', [(.80, .06), (.82, .16), (.86, .20), (.95, .20), (1, .15), (1, -.15), (.95, -.2), (0, -.2)], gold, 160), drehkoerper('e', [(0, .10), (.70, .085), (.81, .06)], email, 160)]
        t.append(lampen([(.905*math.cos(a), .905*math.sin(a), .20) for a in np.linspace(0, 2*math.pi, 30, endpoint=False)], .030, material('l', (1, 1, 1), leuchten=3.5, leuchtfarbe='#FFC460')))
        if f2: t.append(relief(n_, f2, gold))
        bpy.context.view_layer.update(); m = Matrix.Rotation(math.pi/2, 4, 'X')
        for o in t: o.matrix_world = m @ o.matrix_world
        if not f2: text('50:50', (0, -.12, 0), (math.pi/2, 0, 0), .63, gold, LILITA, .05, .024)
        rendern(f'j_{n_}.png')
def herz(x, y):
    d = None
    for k in (-1, 1):
        ax, ay, bx, by = k*.235, .16, 0, -.40; h = np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2), 0, 1); e = np.hypot(x-ax-h*(bx-ax), y-ay-h*(by-ay))-(.285+(.05-.285)*h); d = e if d is None else np.minimum(d, e)
    return d
def uhr(x, y): return np.minimum(np.abs(np.hypot(x, y)-.50)-.07, np.minimum(st(x, y, 0, 0, 0, .32, .05), st(x, y, 0, 0, .22, -.10, .05)))
def zurueck(x, y):
    r = np.hypot(x, y); w = np.arctan2(y, x); bo = np.maximum(np.abs(r-.44)-.075, np.where((w > .35) & (w < 1.35), .2, -.2))
    c, s = math.cos(1.35), math.sin(1.35); px, py = x-.44*c, y-.44*s; tx, ty = s, -c; a, q = px*tx+py*ty, np.abs(px*c+py*s); return np.minimum(bo, np.maximum(a-.24+q*.0, np.maximum(-a-.02, q-(.24-a)*.85)))
def pfeil(x, y, ax, ay, w, l, b_=.075, kopf=.20):
    """Pfeil von (ax, ay) in Richtung w (Bogenmaß), Länge l"""
    c, s = math.cos(w), math.sin(w); u, v = (x-ax)*c+(y-ay)*s, -(x-ax)*s+(y-ay)*c
    schaft = np.maximum(np.maximum(-u, u-(l-kopf)), np.abs(v)-b_); sp = np.maximum((l-kopf)-u, (np.abs(v)-(l-u)*.95)*.72)
    return np.minimum(schaft, sp)
def tausch(x, y): return np.minimum(pfeil(x, y, -.50, .20, 0, 1.0, .080, .34), pfeil(x, y, .50, -.20, math.pi, 1.0, .080, .34))
def sprung(x, y):
    d = None
    for k in (-.30, .10):
        for s in (-1, 1):
            e = st(x, y, 0, k+.36, s*.40, k-.02, .085); d = e if d is None else np.minimum(d, e)
    return d
def wahl(x, y): return np.minimum.reduce([kr(x, y, 0, .32, .215), kasten(x, y, -.33, -.24, .19, .19, .04), np.maximum.reduce([-(y+.43), (y+.02)*.55+np.abs(x-.33)*.84-.105])])
def falle(x, y):
    r = np.hypot(x+.02, (y-.50)); w = np.arctan2(y-.50, x+.02); dick = .155*np.clip(np.cos((w+math.pi/2)*.98), 0, 1)**.55
    d = (np.abs(r-.66)-dick)*.8; d = np.where(np.abs(w+math.pi/2) > 1.45, .3, d); return np.minimum(d, st(x, y, -.655, .43, -.70, .53, .050))
KARTEN = dict(herz=(herz, '#D3125F'), uhr=(uhr, '#1557C9'), zurueck=(zurueck, '#0F8A5A'), wahl=(lambda x, y: wahl(x/.86, y/.86)*.86, '#7A2BD8'), tausch=(tausch, '#C2571A'), doppelt=(None, '#B0122B'), sprung=(sprung, '#1B8FB0'), falle=(lambda x, y: falle((x*math.cos(.5)+y*math.sin(.5))/.80+.02, (-x*math.sin(.5)+y*math.cos(.5))/.80+.06)*.80, '#3C7A12'))
if 'karten' in jobs:
    for n_, (f2, fa) in KARTEN.items():
        szene(300); gold = material('g', (1, .64, .16), metall=1, rau=.2); email = material('e', fa, rau=.2, lack=1, lackrau=.03, metall=.3)
        t = [drehkoerper('rand', [(.80, .06), (.82, .16), (.86, .20), (.95, .20), (1, .15), (1, -.15), (.95, -.2), (0, -.2)], gold, 160), drehkoerper('e', [(0, .10), (.70, .085), (.81, .06)], email, 160),
             lampen([(.905*math.cos(a), .905*math.sin(a), .20) for a in np.linspace(0, 2*math.pi, 30, endpoint=False)], .030, material('l', (1, 1, 1), leuchten=3.5, leuchtfarbe='#FFC460'))]
        if f2: t.append(relief(n_, f2, gold))
        bpy.context.view_layer.update(); m = Matrix.Rotation(math.pi/2, 4, 'X')
        for o in t: o.matrix_world = m @ o.matrix_world
        if not f2: text('x2', (0, -.12, 0), (math.pi/2, 0, 0), .98, gold, LILITA, .05, .028)
        rendern(f'j_{n_}.png')
if 'dreh' in jobs:
    for i in range(5):
        szene(160); taler((0, 0, 0), .95, (0, 0, math.pi*i/8), .06, 'T' if i < 4 else 'T'); rendern(f'd_{i}.png')
