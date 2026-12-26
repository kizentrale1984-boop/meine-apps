"""Gloria, die Elster: Showmasterin der Taler-Treppe. Blick nach -y, Füße bei z=0, Höhe etwa 4,4."""
from werk import *

AUGE_R = (.345, .25, .41)

def feder(name, basis, richtung, normale, L, w, mat, t=.045, biegung=0, seite=0, spitze=.8, farben=None):
    d = Vector(richtung).normalized(); n = Vector(normale); n = (n-d*n.dot(d)).normalized(); q = d.cross(n)
    ss = np.linspace(0.0, 1, 34); aa = np.linspace(0, 2*math.pi, 22, endpoint=False); v = []; f = []; c = []
    for s in ss:
        pr = max(math.sin(math.pi*min(1, max(0, s**spitze))), 0)**.55
        m = Vector(basis)+d*(L*s)+n*(biegung*s*s*L)+q*(seite*s*s*L)
        for a in aa:
            kiel = 1+.35*max(0, math.sin(a))**12            # feiner Kiel in der Mitte
            v.append(m+q*(math.cos(a)*w*pr)+n*(math.sin(a)*t*kiel*(pr**.8)))
            if farben: c.append(farben(s))
    k = len(aa)
    for i in range(len(ss)-1):
        for j in range(k): f.append([i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j])
    return netz_roh(name, np.array(v), np.array(f), mat, farben=np.array(c) if farben else None)

def mischen(a, b, t): return tuple(x+(y-x)*t for x, y in zip(a, b))
def stufe(a, b, x): x = np.clip((x-a)/(b-a), 0, 1); return x*x*(3-2*x)

def materialien():
    M = {}
    M['kleid'] = material('kleid', attribut='f', rau=.38, spec=.6, sheen=.35, sheenfarbe='#7C6BFF', film=420, filmior=1.55, lack=.15, lackrau=.35)
    rauschen(M['kleid'], 26, (1, 1, .22), .16, .02, 4)
    M['blau'] = material('blau', attribut='f', metall=.45, rau=.3, lack=.5, lackrau=.18, film=470, filmior=1.6)
    M['schwanz'] = material('schwanz', attribut='f', metall=.55, rau=.28, lack=.5, lackrau=.15, film=560, filmior=1.65)
    M['weiss'] = material('weiss', '#F3EEFA', rau=.45, sheen=.3, streu=.15, streufarbe=(.6, .5, .8))
    M['gold'] = material('gold', (1, .70, .24), metall=1, rau=.2)
    M['glitzer'] = glitzer(material('glitzer', (1, .74, .28), metall=1, rau=.22), 21, .42)
    M['pink'] = material('pink', '#E5236F', rau=.34, sheen=.6, sheenfarbe='#FF9CC8', lack=.25, lackrau=.3)
    M['schnabel'] = material('schnabel', attribut='f', rau=.28, lack=.6, lackrau=.1, streu=.12, streufarbe=(1, .5, .15))
    M['lid'] = glitzer(material('lid', '#A77BFF', metall=.55, rau=.3, lack=.3), 30, .3)
    M['wimper'] = material('wimper', (.006, .004, .012), rau=.3, lack=.5)
    M['bein'] = material('bein', '#E59A1C', rau=.4, lack=.3)
    M['zunge'] = material('zunge', '#F0567F', rau=.35, lack=.5, streu=.2)
    M['licht'] = material('licht', (1, 1, 1), leuchten=5)
    return M

def augenmaterial(name, blick, pupille=.40):
    m = material(name, (1, 1, 1), rau=.12, lack=1, lackrau=.02, spec=.5)
    n, l, b = knoten(m)
    tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeVectorMath'); no.operation = 'NORMALIZE'; l.new(tc.outputs['Object'], no.inputs[0])
    dp = n.new('ShaderNodeVectorMath'); dp.operation = 'DOT_PRODUCT'; g = Vector(blick).normalized(); dp.inputs[1].default_value = g; l.new(no.outputs[0], dp.inputs[0])
    ac = n.new('ShaderNodeMath'); ac.operation = 'ARCCOSINE'; l.new(dp.outputs['Value'], ac.inputs[0])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'LINEAR'; l.new(ac.outputs[0], r.inputs[0])
    e = r.color_ramp.elements; iris = .66
    stufen = [(0, (.002, .001, .004)), (pupille, (.002, .001, .004)), (pupille+.02, srgb('#5A1FC4')), (iris-.10, srgb('#B06CFF')), (iris-.04, srgb('#3A0F8C')), (iris, srgb('#2A0A66')), (iris+.025, (.93, .92, .97)), (1, (.93, .92, .97))]
    while len(e) > 1: e.remove(e[-1])
    e[0].position, e[0].color = stufen[0][0], (*stufen[0][1], 1)
    for p, c in stufen[1:]: x = e.new(p); x.color = (*c, 1)
    l.new(r.outputs[0], b.inputs['Base Color'])
    return m

def lid(name, v0, v1, mat, r=1.075, dicke=.05):
    us = np.linspace(.0, math.pi, 49); vs = np.linspace(v0, v1, 25)
    v = [[r*math.cos(u), -r*math.sin(u)*math.sin(w), r*math.sin(u)*math.cos(w)] for w in vs for u in us]
    k = len(us); f = [[i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j] for i in range(len(vs)-1) for j in range(k-1)]
    o = netz_roh(name, np.array(v), np.array(f), mat)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = dicke; s.offset = 0
    b = o.modifiers.new('b', 'BEVEL'); b.width = .02; b.segments = 2; b.limit_method = 'ANGLE'
    return o

def faden(name, punkte, mat, dicke):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = dicke; c.bevel_resolution = 5; c.use_fill_caps = True
    K = kurve([p for p in punkte], 16); sp = c.splines.new('POLY'); sp.points.add(len(K)-1)
    for q, k in zip(sp.points, K): q.co = (*k[:3], 1); q.radius = float(k[3])
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); c.materials.append(mat); c.splines[0].use_smooth = True
    return o

def auge(seite, M, P):
    blick = P.get('blick', (0, -1, 0)); g = Vector((blick[0]-seite*.10, blick[1], blick[2]))
    m = augenmaterial(f'auge{seite}', g, P.get('pupille', .40))
    ort = Vector((seite*.375, -.70, 3.0)); drehung = Euler((0, P.get('schraeg', 0)*seite, seite*.20))
    e = kugelobj('auge', (0, 0, 0), 1, m, 96); teile = [e]
    oben, unten = P.get('oben', 38), P.get('unten', 152)
    if seite in P.get('nur', {}): oben, unten = P['nur'][seite]
    teile.append(lid('lid_o', math.radians(-55), math.radians(oben), M['lid']))
    teile.append(lid('lid_u', math.radians(235), math.radians(unten), M['lid']))
    # Wimpern außen am Oberlid
    a = math.radians(oben)
    for i, ug in enumerate((14, 30, 47, 65)):
        u = math.radians(ug if seite > 0 else 180-ug); r = 1.10
        p = Vector((r*math.cos(u), -r*math.sin(u)*math.sin(a), r*math.sin(u)*math.cos(a)))
        aus = Vector((math.cos(u)*1.05, -.75*math.sin(u), .55+.3*(oben < 95)-.5*(oben > 95))).normalized(); L = .50-.06*i
        teile.append(faden('wimper', [(*p, 1), (*(p+aus*L*.5+Vector((0, -.03, .02))), .72), (*(p+aus*L+Vector((0, 0, .16))), .10)], M['wimper'], .052))
    if unten-oben > 42:                                            # Glanzpunkte
        for (dx, dz, r) in ((.24, .36, .115), (-.20, -.26, .055)):
            q = Vector((g.x*.9+dx, -1, g.z*.9+dz)).normalized()*1.03
            teile.append(kugelobj('glanz', q, (r, r*.3, r), M['licht'], 24))
    for o in teile:
        o.matrix_world = Matrix.LocRotScale(ort, drehung, Vector(AUGE_R)) @ o.matrix_world
    return teile

def fluegel(seite, M, P):
    """P: {'arm': [Schulter.., Ellenbogen, Hand], 'finger': Richtung, 'flaeche': Normale}"""
    s = seite; t = []
    arm = [(*[a*b for a, b in zip(p, (s, 1, 1))], r) for p, r in zip(P['arm'], (.27, .22, .19, .15))]
    K = kurve(arm, 24); lo = K[:, :3].min(0)-.35; hi = K[:, :3].max(0)+.35
    dunkel, hell = srgb('#0D1E8A'), srgb('#2F6BFF')
    fa = lambda v: np.tile(np.array(dunkel), (len(v), 1))+(np.array(hell)-np.array(dunkel))*stufe(-.2, .5, np.sin(v[:, 2:3]*9)*.2+.1)
    t.append(netz('arm', lambda p: schlauch(p, arm, 20), list(zip(lo, hi)), .035, M['blau'], fa))
    fl = Vector((P['flaeche'][0]*s, *P['flaeche'][1:])).normalized()
    # Schwungfedern am Unterarm
    n = P.get('schwung', 6); hang = Vector((P['hang'][0]*s, *P['hang'][1:])).normalized()
    ell, hand = Vector(K[len(K)//3][:3]), Vector(K[-1][:3])
    for reihe, (len_, br, vor) in enumerate(((1.0, .17, .10), (.62, .15, -.02))):
        for i in range(n):
            u = i/(n-1); q = K[int((.18+.80*u)*(len(K)-1))]; b = Vector(q[:3])
            r = (hang*(1-.35*u)+Vector((P['finger'][0]*s, *P['finger'][1:])).normalized()*(.15+.5*u)).normalized()
            L = len_*(.78+.30*math.sin(math.pi*(.25+.6*u)))*P.get('federlang', 1)
            fc = (lambda s_, re=reihe: mischen(srgb('#0A1770'), srgb('#3F7DFF' if re else '#2450E8'), max(0, min(1, s_*1.15))))
            t.append(feder('schwung', b-r*.05+fl*vor, r, fl, L, br, M['blau'], .04, -.10, 0, .85, fc))
    # Handfedern wie weiße Handschuhe
    fi = Vector((P['finger'][0]*s, *P['finger'][1:])).normalized(); quer = fi.cross(fl).normalized()
    for i, w in enumerate(P.get('faecher', (-.62, -.22, .16, .55))):
        r = (fi*math.cos(w)+quer*math.sin(w)*s).normalized()
        t.append(feder('finger', hand+r*-.02+fl*(-.05-.012*i), r, fl, (.50, .60, .60, .48)[i % 4]*P.get('fingerlang', 1), .125, M['weiss'], .07, P.get('kruemmung', -.12), 0, .72))
    t.append(kugelobj('manschette', hand, (.19, .19, .19), M['weiss'], 32))
    return t

def mikrofon(ort, richtung, M, skala=1):
    """Goldenes Mikrofon; richtung zeigt vom Griff zum Kopf"""
    dunkel = material('gitter', (.95, .62, .20), metall=1, rau=.3)
    n, l, b = knoten(dunkel)
    tc = n.new('ShaderNodeTexCoord'); v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 24; bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1; bu.inputs['Distance'].default_value = .03; bu.invert = True
    l.new(tc.outputs['Object'], v.inputs['Vector']); l.new(v.outputs['Distance'], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    schwarz = material('griff', (.02, .012, .04), rau=.3, lack=.6)
    t = [drehkoerper('griff', [(0, -.55), (.055, -.55), (.075, -.52), (.10, .22), (.10, .26)], schwarz, 40),
         drehkoerper('ring', [(.10, .22), (.135, .23), (.15, .27), (.15, .33), (.13, .36)], M['gold'], 40),
         kugelobj('kopf', (0, 0, .50), .20, dunkel, 64),
         drehkoerper('reif', [(.195, .47), (.225, .48), (.225, .52), (.195, .53)], M['gold'], 48)]
    q = Vector(richtung).to_track_quat('Z', 'Y')
    for o in t: o.matrix_world = Matrix.LocRotScale(Vector(ort), q, Vector((skala,)*3)) @ o.matrix_world
    return t

ARM_LINKS = {'arm': [(.62, .02, 2.05), (1.18, .02, 1.70), (1.30, -.45, 1.75), (.98, -.86, 2.02)], 'finger': (-.62, -.25, .75), 'flaeche': (.2, 1, .15), 'hang': (.75, .25, -.75), 'fingerlang': .72, 'faecher': (-.5, -.12, .28, .66), 'kruemmung': -.45, 'schwung': 6}
ARM_RECHTS = {'arm': [(.62, .02, 2.05), (1.20, .05, 2.00), (1.50, -.15, 2.45), (1.56, -.30, 3.00)], 'finger': (.22, -.12, .97), 'flaeche': (0, 1, 0), 'hang': (.80, .15, -.62), 'schwung': 7}
ARM_ZEIGT = {'arm': [(.62, .02, 2.05), (1.22, -.05, 1.86), (1.55, -.42, 1.72), (1.92, -.72, 1.66)], 'finger': (.86, -.30, -.30), 'flaeche': (.1, .9, .5), 'hang': (.35, .25, -.9), 'schwung': 7, 'faecher': (-.40, -.12, .16, .46), 'federlang': .92}
ARM_HOCH = {'arm': [(.62, .02, 2.05), (1.18, .02, 2.15), (1.48, -.10, 2.75), (1.62, -.20, 3.42)], 'finger': (.30, -.10, .95), 'flaeche': (0, 1, 0), 'hang': (.86, .15, -.45), 'schwung': 7, 'federlang': 1.08}
ARM_WANGE = {'arm': [(.62, .02, 2.05), (1.34, -.28, 1.86), (1.36, -.72, 2.28), (1.06, -.86, 2.62)], 'finger': (-.16, -.06, .98), 'flaeche': (.5, .86, 0), 'hang': (.80, .30, -.55), 'schwung': 6, 'faecher': (-.42, -.12, .18, .50), 'fingerlang': .86}
ARM_KINN = {'arm': [(.62, .02, 2.05), (1.30, -.30, 1.62), (1.06, -.92, 1.60), (.50, -1.34, 1.84)], 'finger': (-.38, -.10, .92), 'flaeche': (.1, 1, .1), 'hang': (.72, .20, -.75), 'schwung': 6, 'faecher': (-.34, -.06, .22, .52), 'fingerlang': .72}
ARM_UMARMT = {'arm': [(.62, .02, 2.05), (1.36, -.34, 1.72), (1.34, -.98, 1.42), (.94, -1.42, 1.34)], 'finger': (-.92, -.12, .12), 'flaeche': (0, 1, 0), 'hang': (.70, .30, -.72), 'schwung': 6, 'faecher': (-.52, -.18, .16, .50), 'fingerlang': .95}
POSEN = {
    'schreck': dict(oben=16, unten=166, blick=(0, -1, .02), pupille=.24, schnabel=.62, links=ARM_WANGE, rechts=ARM_WANGE, mikro=False, braue=(.16, .10)),
    'denkt': dict(oben=52, unten=142, blick=(.42, -1, .46), schnabel=.04, rechts=ARM_KINN, braue=(.10, -.04)),
    'reich': dict(oben=60, unten=64, schnabel=.36, links=ARM_UMARMT, rechts=ARM_UMARMT, mikro=False, braue=(.08, .05)),
    'gruss': dict(oben=40, unten=150, blick=(.05, -1, .04), schnabel=.34),
    'frage': dict(oben=44, unten=150, blick=(.10, -1, -.04), schnabel=.20, rechts=ARM_ZEIGT, braue=(.03, .05)),
    'jubel': dict(oben=58, unten=66, schnabel=.52, links=ARM_HOCH, rechts=ARM_HOCH, mikro=False, braue=(.10, .06)),
    'frech': dict(oben=74, unten=138, blick=(.42, -1, -.06), schnabel=.06, rechts=ARM_ZEIGT, braue=(-.10, .10)),
}

for n_, basis, neu_ in (('frage_auf', 'frage', dict(schnabel=.44)), ('frage_zu', 'frage', dict(oben=104, unten=106)), ('frech_auf', 'frech', dict(schnabel=.32)), ('frech_zu', 'frech', dict(oben=104, unten=106)),
                        ('gruss_zu', 'gruss', dict(oben=104, unten=106)), ('denkt_zu', 'denkt', dict(oben=104, unten=106))):
    POSEN[n_] = {**POSEN[basis], **neu_}

def gloria(pose='gruss', beine=True, **mehr):
    P = dict(POSEN.get(pose, {})); P.update(mehr); M = materialien(); t = []
    schwarz = np.array(srgb('#14122B')); weiss = np.array(srgb('#F4F0FB')); rouge = np.array(srgb('#D8236E'))
    def koerper(p):
        d = smin(ellipsoid(p, (0, .08, 1.46), (.84, .74, 1.02)), ellipsoid(p, (0, 0, 2.88), (1.02, .92, .92)), .30)
        for s in (-1, 1): d = smin(d, ellipsoid(p, (s*.52, -.40, 2.60), (.44, .42, .36)), .25)
        return d
    def farbe(v):
        x, y, z = v[:, 0], v[:, 1], v[:, 2]
        w = np.arctan2(x, 1.95-z)
        e = np.sqrt((x/.66)**2+((z-1.18)/.80)**2)+.030*np.abs(np.sin(w*9))
        bauch = (1-stufe(.97, 1.0, e))*(y < .15)
        c = schwarz+(weiss-schwarz)*bauch[:, None]
        r = sum(np.exp(-(((x-s*.70)/.20)**2+((z-2.56)/.13)**2)) for s in (-1, 1))*(y < -.2)*.75
        return c+(rouge-c)*np.clip(r, 0, 1)[:, None]
    t.append(netz('koerper', koerper, [(-1.2, 1.2), (-1.1, 1.1), (.35, 4.15)], .034, M['kleid'], farbe))
    for i, (w, L_, nach) in enumerate(((-.95, .62, .25), (-.60, .80, .34), (-.28, .66, .42))):   # Schopf aus drei Federn
        t.append(feder('schopf', (-.16+.06*i, .02+.05*i, 3.66), (math.sin(w), nach, math.cos(w)), (.2, -1, .35), L_, .125, M['blau'], .05, -.28, 0, .8, lambda s_: mischen(srgb('#1A1450'), srgb('#3F6DFF'), s_)))
    # Schnabel
    orange, spitz, mund = np.array(srgb('#FFA41B')), np.array(srgb('#FF7A12')), np.array(srgb('#6E0F2E'))
    zm = lambda y: 2.44+.95*np.maximum(0, y+1.05)**2-.16*np.maximum(0, -1.05-y)
    streck = lambda p: np.stack([p[:, 0]/1.16, p[:, 1], p[:, 2]], 1)
    ob = lambda p: smax(schlauch(streck(p), [(0, -.55, 2.66, .36), (0, -.95, 2.64, .285), (0, -1.32, 2.52, .17), (0, -1.60, 2.31, .035)], 72), zm(p[:, 1])-p[:, 2], .03)
    un = lambda p: smax(schlauch(streck(p), [(0, -.55, 2.45, .27), (0, -.92, 2.41, .22), (0, -1.22, 2.33, .125), (0, -1.42, 2.25, .035)], 72), p[:, 2]-zm(p[:, 1])+.012, .03)
    def sf(oberteil):
        def g(v):
            k = stufe(-1.0, -1.6, v[:, 1])[:, None]; c = orange+(spitz-orange)*k
            innen = (np.abs(v[:, 2]-zm(v[:, 1])) < .022)[:, None]
            return np.where(innen, mund, c)
        return g
    t.append(netz('schnabel_o', ob, [(-.5, .5), (-1.75, -.3), (2.1, 3.1)], .018, M['schnabel'], sf(1)))
    u = netz('schnabel_u', un, [(-.5, .5), (-1.6, -.3), (1.95, 2.85)], .018, M['schnabel'], sf(0))
    z = kugelobj('zunge', (0, -.98, 2.44), (.15, .30, .07), M['zunge'], 32)
    g = P.get('schnabel', .3); an = Vector((0, -.58, 2.50))
    for o in (u, z): o.matrix_world = Matrix.Translation(an) @ Matrix.Rotation(g, 4, 'X') @ Matrix.Translation(-an) @ o.matrix_world
    t += [u, z]
    for s in (-1, 1): t.append(kugelobj('nase', (s*.13, -1.02, 2.885), (.030, .055, .018), M['wimper'], 16))
    for s in (-1, 1): t += auge(s, M, P)
    # Augenbrauen
    br = P.get('braue', (0, 0))
    for s in (-1, 1):
        t.append(faden('braue', [(s*.16, -.86, 3.50+br[0], .5), (s*.40, -.80, 3.60+br[0]*.5+br[1]*.5, 1), (s*.66, -.62, 3.52+br[1], .25)], M['lid'], .05))
    # Glitzerfliege
    def fliege(p):
        q = np.stack([np.abs(p[:, 0]), (p[:, 1]+.90)/.62, p[:, 2]-2.0], 1)
        d = kapsel(q, (.10, 0, 0), (.42, 0, .05), .07, .185); d = smin(d, kapsel(q, (.10, 0, 0), (.42, 0, -.07), .07, .17), .05)
        d = smax(d, q[:, 0]-.50, .05); falte = .018*np.cos(q[:, 2]*38)*np.exp(-((q[:, 0]-.15)/.13)**2)
        return (smin(d+falte, ellipsoid(q, (0, -.05, 0), (.115, .17, .135)), .015))*.62
    t.append(netz('fliege', fliege, [(-.62, .62), (-1.25, -.55), (1.65, 2.35)], .016, M['glitzer']))
    # Hut
    hut = [drehkoerper('hut', [(0, .60), (.30, .60), (.375, .585), (.40, .55), (.385, .40), (.355, .12), (.35, .04), (.40, .015), (.52, .02), (.62, .07), (.655, .085), (.66, .065), (.62, .03), (.52, -.03), (.36, -.04), (0, -.04)], M['pink'], 96),
           drehkoerper('band', [(.352, .03), (.372, .035), (.378, .06), (.381, .155), (.376, .18), (.358, .185)], M['gold'], 96)]
    muenze = [drehkoerper('muenze', [(0, .03), (.115, .03), (.125, .045), (.15, .045), (.16, .03), (.16, -.03), (0, -.03)], M['gold'], 64)]
    for o in muenze: o.matrix_world = Matrix.Translation((-.10, -.385, .13)) @ Matrix.Rotation(math.radians(-15), 4, 'Z') @ Matrix.Rotation(math.pi/2, 4, 'X') @ o.matrix_world
    h = Matrix.Translation((.34, -.04, 3.66)) @ Matrix.Rotation(math.radians(21), 4, 'Y') @ Matrix.Rotation(math.radians(8), 4, 'X') @ Matrix.Scale(1.06, 4)
    for o in hut+muenze: o.matrix_world = h @ o.matrix_world
    t += hut+muenze
    # Flügel, Mikrofon, Schwanz, Beine
    L, R = P.get('links', ARM_LINKS), P.get('rechts', ARM_RECHTS)
    t += fluegel(-1, M, L)+fluegel(1, M, R)
    if P.get('mikro', True): t += mikrofon(P.get('mikroort', (-.86, -1.02, 2.02)), P.get('mikrorichtung', (.42, -.18, .9)), M, .92)
    for i, w in enumerate((-.34, -.17, 0, .17, .34)):
        r = Vector((math.sin(w)+P.get('schwanz', .55), .55, -.62+.12*abs(w))); fc = lambda s_: mischen(srgb('#1C5BD0'), mischen(srgb('#17D3B0'), srgb('#9A4BFF'), max(0, s_*1.9-.95)), min(1, s_*2))
        t.append(feder('schwanz', (.05+w*.4, .62, 1.05), r, (0, 1, .5), 2.35-.35*abs(w)*3, .20, M['schwanz'], .045, .02, 0, .95, fc))
    if beine:
        for s in (-1, 1):
            x = s*.34; f = lambda p, x=x: smin(schlauch(p, [(x, .05, .75, .10), (x, .02, .40, .072), (x, 0, .10, .075)], 10),
                smin(smin(schlauch(p, [(x, 0, .09, .075), (x, -.25, .08, .07), (x, -.44, .055, .05)], 8), schlauch(p, [(x, 0, .09, .075), (x-.16, -.20, .08, .065), (x-.27, -.34, .055, .045)], 8), .05),
                     smin(schlauch(p, [(x, 0, .09, .075), (x+.16, -.20, .08, .065), (x+.27, -.34, .055, .045)], 8), schlauch(p, [(x, 0, .09, .07), (x, .14, .07, .055), (x, .25, .05, .04)], 8), .05), .05), .05)
            t.append(netz('bein', f, [(x-.45, x+.45), (-.6, .4), (-.02, .85)], .022, M['bein']))
    return gruppe('gloria', t)

def licht_figur(staerke=1.0):
    flaeche((-3.2, -5.2, 5.6), (0, 0, 2.4), 520*staerke, (1, .90, .80), 2.2)
    flaeche((4.6, -4.2, 2.6), (0, 0, 2.2), 190*staerke, (.66, .56, 1), 3)
    flaeche((-4.2, 3.0, 4.6), (0, 0, 2.6), 900*staerke, (1, .30, .62), 1.6, 3)
    flaeche((4.4, 3.2, 4.8), (0, 0, 2.6), 1000*staerke, (.38, .52, 1), 1.6, 3)
    flaeche((0, -2.5, -1.5), (0, 0, 2), 60*staerke, (.7, .4, 1), 3)

if __name__ == '__main__':
    a = sys.argv[1:] or ['gruss']
    s = neu(700, 860, int(a[1]) if len(a) > 1 else 24)
    gloria(a[0]); licht_figur()
    umgebung(staerke=.45)
    kamera((0, -15, 2.7), (.1, 0, 2.15), 100)
    rendern(f'g_{a[0]}.png')
