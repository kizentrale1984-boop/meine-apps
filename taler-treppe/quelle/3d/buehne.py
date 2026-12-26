"""Die Showbühne: 15 Stufen, Samtvorhang, Glühlampen und ein riesiger goldener Taler."""
from figuren import *

PREISE = ['100', '200', '300', '500', '1.000', '2.000', '4.000', '8.000', '16.000', '32.000', '64.000', '125.000', '250.000', '500.000', '1 Mio.']
BREIT, HOCH, TIEF = 1.36, .46, 2.7
LILITA = 'schrift/lilita-one.ttf'; SHRIK = 'schrift/shrikhand.ttf'

def pfad():
    """Mitte jeder Trittfläche und Blickrichtung der Vorderkante"""
    x, y = -8.6, -.6; out = []
    for i in range(15):
        phi = math.radians(2+2.2*i)
        out.append((x, y, HOCH*(i+1), phi)); x += BREIT*math.cos(phi+.02); y += BREIT*math.sin(phi+.02)
    return out

def text(inhalt, ort, drehung, groesse, mat, schrift=LILITA, tief=.03, fase=.008, mat_seite=None, aus='CENTER', hoehe='CENTER'):
    c = bpy.data.curves.new('t', 'FONT'); c.body = inhalt; c.font = bpy.data.fonts.load(schrift, check_existing=True)
    c.size = groesse; c.extrude = tief; c.bevel_depth = fase; c.bevel_resolution = 3; c.align_x = aus; c.align_y = hoehe
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); o.location = ort; o.rotation_euler = drehung
    c.materials.append(mat); return o

def lampen(punkte, r, mat):
    """Viele kleine Kugeln als ein Netz"""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1); k = bpy.context.object
    v = np.array([p.co[:] for p in k.data.vertices]); f = [list(p.vertices) for p in k.data.polygons]; bpy.data.objects.remove(k)
    vs = []; fs = []; n = 0
    tri = np.array([[a[0], a[j], a[j+1]] for a in f for j in range(1, len(a)-1)])
    for p in punkte: vs.append(v*r+np.array(p)); fs.append(tri+n); n += len(v)
    return netz_roh('lampen', np.vstack(vs), np.vstack(fs), mat)

def taler(ort, r, drehung=(0, 0, 0), leuchten=0.0, praegung='T'):
    gold = material('talergold', (1, .55, .10), metall=1, rau=.30); hell = material('talerhell', (1, .66, .17), metall=1, rau=.20)
    if leuchten:
        n, l, b = knoten(gold); b.inputs['Emission Color'].default_value = (1, .50, .10, 1); b.inputs['Emission Strength'].default_value = leuchten
    t = [drehkoerper('scheibe', [(0, .10), (.74, .10), (.755, .105), (.765, .145), (.78, .155), (.80, .145), (.815, .105), (.875, .10), (.89, .12), (.90, .19), (.93, .215), (.975, .205), (1, .17), (1, -.17), (.975, -.205), (0, -.2)], gold, 200),
         lampen([(.845*math.cos(a), .845*math.sin(a), .10) for a in np.linspace(0, 2*math.pi, 48, endpoint=False)], .021, hell)]
    # Riffelrand
    kerben = []
    for a in np.linspace(0, 2*math.pi, 96, endpoint=False): kerben.append((math.cos(a)*1.0, math.sin(a)*1.0))
    v = []; f = []
    for i, (cx, cy) in enumerate(kerben):
        a = math.atan2(cy, cx); 
        for da, rr in ((-.018, .995), (0, 1.018), (.018, .995)):
            for z in (-.165, .165): v.append((math.cos(a+da)*rr, math.sin(a+da)*rr, z))
        b_ = i*6; f += [[b_, b_+2, b_+3, b_+1], [b_+2, b_+4, b_+5, b_+3]]
    t.append(netz_roh('rand', np.array(v), np.array(f), gold, glatt=False))
    st = []; sf = []
    for k in range(40):
        a = 2*math.pi*k/40; w = .030; b0 = len(st)
        for rr, ww in ((.34, .35), (.715, 1)):
            for da, z in ((-w*ww, .10), (0, .10+.022*ww), (w*ww, .10)): st.append((math.cos(a+da)*rr, math.sin(a+da)*rr, z))
        sf += [[b0, b0+3, b0+4, b0+1], [b0+1, b0+4, b0+5, b0+2]]
    t.append(netz_roh('strahlen', np.array(st), np.array(sf), hell, glatt=False))
    if praegung:
        t.append(text(praegung, (0.0, .0, .10), (0, 0, 0), 1.02, hell, SHRIK, .05, .022))
        for s in (-1, 1): t.append(stern((s*.56, .0, .115), .105, hell))
        t.append(stern((0, .60, .115), .085, hell))
    M_ = Matrix.LocRotScale(Vector(ort), Euler(drehung), Vector((r, r, r))) @ Matrix.Rotation(math.pi/2, 4, 'X')
    bpy.context.view_layer.update()
    for o in t: o.matrix_world = M_ @ o.matrix_world
    return t

def stern(ort, r, mat, n=5):
    v = [(0, 0, .05)]+[((r if i % 2 == 0 else r*.45)*math.sin(math.pi*i/n), (r if i % 2 == 0 else r*.45)*math.cos(math.pi*i/n), 0) for i in range(2*n)]
    f = [[0, (i+1) % (2*n)+1, i+1] for i in range(2*n)]
    o = netz_roh('stern', np.array(v)+np.array([0, 0, 0]), np.array(f), mat, glatt=False); o.location = ort; bpy.context.view_layer.update(); return o

def vorhang(x0, x1, y, hoehe, mat, falten=2.3, tiefe=.42, bogen=0.0, z0=0):
    xs = np.linspace(x0, x1, int((x1-x0)*28)); zs = np.linspace(z0, hoehe, 30); v = []
    rng = np.random.default_rng(4); ph = np.cumsum(falten*(1+.35*np.interp(xs, np.linspace(x0, x1, 40), rng.uniform(-1, 1, 40))))*(xs[1]-xs[0])*2.2
    for z in zs:
        k = 1-.25*(z-z0)/(hoehe-z0)
        fy = tiefe*k*(np.sin(ph)+.28*np.sin(2.1*ph+.6))
        v.append(np.stack([xs, y+fy+bogen*((xs-(x0+x1)/2)/(x1-x0)*2)**2, np.full_like(xs, z)], 1))
    k = len(xs); f = np.array([[i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j] for i in range(len(zs)-1) for j in range(k-1)])
    return netz_roh('vorhang', np.vstack(v), f, mat)

def lichtkegel(ort, ziel, r0, r1, farbe, staerke):
    """Sichtbarer Scheinwerferstrahl: durchscheinender Kegel, der nach unten und am Rand ausläuft"""
    m = bpy.data.materials.new('strahl'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    out = n.new('ShaderNodeOutputMaterial'); ad = n.new('ShaderNodeAddShader'); tr = n.new('ShaderNodeBsdfTransparent'); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (*srgb(farbe), 1)
    lw = n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; inv = n.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; l.new(lw.outputs['Facing'], inv.inputs[1])
    po = n.new('ShaderNodeMath'); po.operation = 'POWER'; po.inputs[1].default_value = 2.6; l.new(inv.outputs[0], po.inputs[0])
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sp.inputs[0])
    p2 = n.new('ShaderNodeMath'); p2.operation = 'POWER'; p2.inputs[1].default_value = 1.9; l.new(sp.outputs['Z'], p2.inputs[0])
    mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(po.outputs[0], mu.inputs[0]); l.new(p2.outputs[0], mu.inputs[1])
    ms = n.new('ShaderNodeMath'); ms.operation = 'MULTIPLY'; ms.inputs[1].default_value = staerke; l.new(mu.outputs[0], ms.inputs[0]); l.new(ms.outputs[0], em.inputs[1])
    l.new(tr.outputs[0], ad.inputs[0]); l.new(em.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], out.inputs[0])
    d = Vector(ort)-Vector(ziel); L = d.length
    o = drehkoerper('strahl', [(r1, 0), (r0, L)], m, 64); o.matrix_world = Matrix.LocRotScale(Vector(ziel), d.to_track_quat('Z', 'Y'), None)
    o.visible_shadow = False; o.visible_diffuse = False
    return o

def verlauf(name, oben, unten, staerke):
    """Leuchttafel, die oben hell ist und nach unten ausläuft"""
    m = material(name, '#1A0A44', rau=.18, lack=.6, lackrau=.05); n, l, b = knoten(m)
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sp.inputs[0])
    po = n.new('ShaderNodeMath'); po.operation = 'POWER'; po.inputs[1].default_value = 2.4; l.new(sp.outputs['Z'], po.inputs[0])
    mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = staerke; l.new(po.outputs[0], mu.inputs[0])
    b.inputs['Emission Color'].default_value = (*srgb(oben), 1); l.new(mu.outputs[0], b.inputs['Emission Strength'])
    return m

THEMEN = {
    'theater': dict(boden='#1C0B42', brau=.10, block='#35147A', tritt='#7B4BE0', tleucht=('#8A5BFF', .16), led='#C9A6FF', tafel=('#6A2BFF', '#1A0A44', 1.5), samt='#2E0D66', sheen='#9A5BFF', ring='#7A0F4F', kette='#FFB24A',
        oben=((.95, .22, .70), (.52, .25, 1), (.95, .25, .65), (.40, .30, 1), (.95, .25, .70)), licht=((1, .86, .80), (.72, .55, 1)), strahl=('#8E63FF', '#FF6BC0', '#7FA0FF', '#C98BFF')),
    'winter': dict(boden='#0C2A5C', brau=.16, block='#0F3F86', tritt='#CFEBFF', tleucht=('#8FD0FF', .20), led='#E6F6FF', tafel=('#2E9BFF', '#07224E', 1.35), samt='#0B2A63', sheen='#7FC4FF', ring='#0D5FA8', kette='#FFD48A',
        oben=((.25, .60, 1), (.35, .45, 1), (.20, .75, 1), (.45, .50, 1), (.25, .65, 1)), licht=((1, .93, .86), (.55, .75, 1)), strahl=('#7FC8FF', '#B9A6FF', '#8FE3FF', '#7FA8FF')),
    'dschungel': dict(boden='#06281F', brau=.12, block='#3A3323', tritt='#62B936', tleucht=('#8BE04A', .10), led='#E8FF9A', tafel=('#16B868', '#06231A', 1.15), samt='#07301F', sheen='#3FBF7A', ring='#6B3A12', kette='#FF9A2E',
        oben=((.20, .95, .45), (.85, .75, .20), (.10, .80, .60), (.35, .95, .30), (.15, .85, .55)), licht=((1, .88, .66), (.55, 1, .70)), strahl=('#B8FF7A', '#FFD36B', '#7AFFC0', '#D6FF8A')),
    'weltraum': dict(boden='#05060F', brau=.06, block='#0B1238', tritt='#2FC4F0', tleucht=('#35D6FF', .35), led='#7FF0FF', tafel=('#0FA8FF', '#040A24', 1.5), samt=None, sheen=None, ring='#1B2A8C', kette=None,
        oben=((.20, .50, 1), (.70, .20, 1), (.10, .80, 1), (.60, .25, 1), (.20, .55, 1)), licht=((.95, .92, 1), (.50, .60, 1)), strahl=('#5FB8FF', '#C07AFF', '#5FF0FF', '#8A8CFF')),
}

def tanne(x, y, h, rng, M):
    gruen, schnee, warm = M; lagen = 6; t = []; pts = []
    t.append(drehkoerper('stamm', [(.16*h/6, 0), (.12*h/6, h*.3)], material('stamm', '#3A2010', rau=.8), 16)); t[-1].location = (x, y, 0)
    for i in range(lagen):
        z0 = h*(.10+.145*i); z1 = z0+h*(.30-.018*i); R = h*(.30-.043*i); n = 72; ph = rng.uniform(0, 6)
        for mat, a, b, dz, ab in ((gruen, 0, 1, 0, 1), (schnee, .0, .80, .035*h/6, 1.0)):
            v = []; f = []; ss = np.linspace(a, b, 10)
            for u in ss:
                for k in range(n):
                    w = 2*math.pi*k/n; zack = 1+(.16 if mat is gruen else .20)*math.sin(9*w+ph)*u+.05*math.sin(23*w+ph)*u
                    rr = R*(u**.92)*zack; v.append((x+rr*math.cos(w), y+rr*math.sin(w), z1-(z1-z0)*(u**1.25)+dz-(.05*h/6*math.sin(9*w+ph)*u)))
            for p in range(len(ss)-1):
                for k in range(n): f.append([p*n+k, p*n+(k+1) % n, (p+1)*n+(k+1) % n, (p+1)*n+k])
            t.append(netz_roh('lage', np.array(v), np.array(f), mat))
        for k in range(9):
            w = 2*math.pi*k/9-ph/9+math.pi/18; pts.append((x+R*1.13*math.cos(w), y+R*1.13*math.sin(w), z0-.02*h/6))
    lampen(pts, .075*h/6+.02, warm); s_ = stern((x, y-.05, h*1.02), .30*h/6, warm); s_.rotation_euler = (math.pi/2, 0, 0)
    return t

def geschenk(x, y, g, farbe, dreh, gold):
    quader('paket', (g, g, g*.8), (x, y, g*.4), material('papier', farbe, rau=.3, lack=.5), .03, 2, (0, 0, dreh))
    for b_ in ((g*.16, g*1.02, g*.82), (g*1.02, g*.16, g*.82)): quader('band', b_, (x, y, g*.41), gold, .01, 2, (0, 0, dreh))
    for w in (.5, 2.2, 3.7, 5.3): feder('schleife', (x, y, g*.82), (math.cos(w), math.sin(w), .8), (0, 0, 1), g*.42, g*.13, gold, .03, -.5, 0, .8)

def extra_winter(S, mitte):
    rng = np.random.default_rng(3); weiss = material('schnee', '#F4FAFF', rau=.55, streu=.3, streufarbe=(.5, .7, 1), sheen=.4); eis = material('eis', '#CDEBFF', rau=.08, lack=1, lackrau=.02, leuchten=.12, leuchtfarbe='#8FD0FF', durchsicht=.35)
    M = (material('nadeln', '#0B4A33', rau=.7), weiss, material('l', (1, 1, 1), leuchten=6, leuchtfarbe='#FFC760')); gold = material('g', (1, .70, .24), metall=1, rau=.2)
    for x, y, h in ((-13.5, 8.0, 7.8), (-9.3, 9.6, 10.2), (-5.2, 8.4, 7.4), (-1.2, 10.4, 11.4), (3.4, 9.6, 9.0), (16.5, 9.2, 9.4), (20.5, 10.4, 11.6), (24.5, 9.0, 8.4), (-18, 9.6, 10.4), (-22.5, 8.6, 8.4)): tanne(x, y, h, rng, M)
    for x, y, a, b, c in ((-12, 7.4, 4.2, 1.6, .55), (-6.5, 7.2, 4.6, 1.5, .65), (0, 7.8, 5, 1.4, .5), (18, 7.6, 5, 1.7, .7), (-20, 7.6, 5, 1.8, .6), (13.2, 5.0, 2.4, 1.2, .5), (-11.8, .4, 1.4, 1.1, .38), (12.6, 1.8, 2.2, 1.0, .42)): kugelobj('haufen', (x, y, 0), (a, b, c), weiss, 48)
    for x, y, g, f, d in ((-10.9, 2.6, 1.0, '#C8102E', .4), (-12.2, 2.9, .75, '#1E7A3C', -.3), (-11.5, 1.7, .55, '#F5F0FF', .9), (13.4, 3.4, 1.2, '#C8102E', -.4), (14.8, 3.0, .8, '#5A1690', .5), (-3.2, -9.0, .62, '#C8102E', .3), (-2.4, -8.6, .42, '#1557C9', -.4)): geschenk(x, y, g, f, d, gold)
    for i, (x, y, z, p) in enumerate(S):                          # Eiszapfen neben den Beträgen
        for s_ in (-1, 1):
            for k in range(3):
                u = s_*(BREIT*.5-.06-.10*k); L = min(z*.6, rng.uniform(.16, .46)); a = Vector((x, y, 0))+Vector((math.cos(p), math.sin(p), 0))*u+Vector((math.sin(p), -math.cos(p), 0))*(TIEF/2+.07)
                o = drehkoerper('zapfen', [(.045, 0), (.034, -L*.35), (.016, -L*.75), (0, -L)], eis, 12); o.location = (a.x, a.y, z-.06)
    lampen([(rng.uniform(-22, 24), rng.uniform(-9, 8), rng.uniform(.6, 21)) for _ in range(420)], .045, material('flocke', '#FFFFFF', leuchten=1.1, leuchtfarbe='#EAF5FF'))

def extra_dschungel(S, mitte):
    rng = np.random.default_rng(5); blatt = material('blatt', attribut='f', rau=.32, lack=.45, lackrau=.15, streu=.08, streufarbe=(.4, 1, .3)); stein = material('fels', '#4A4433', rau=.85)
    def farn(x, y, z, n, L, w, auf, dunkel=False):
        for i in range(n):
            a = 2*math.pi*(i+rng.uniform(-.3, .3))/n; e = auf+rng.uniform(-.2, .25); l_ = L*rng.uniform(.75, 1.15); c1, c2 = ('#0A5A2A', '#1E9A44') if dunkel else ('#0E7A34', '#63CF46')
            feder('blatt', (x, y, z), (math.cos(a)*math.cos(e), math.sin(a)*math.cos(e)*.8, math.sin(e)), (0, 0, 1), l_, w*rng.uniform(.8, 1.2), blatt, .03, -.55, 0, .75, lambda s_, c1=c1, c2=c2: mischen(srgb(c1), srgb(c2), s_))
    def bluete(x, y, z, g, f):
        m = material('bluete', f, rau=.4, streu=.3, streufarbe=(1, .4, .5))
        for i in range(5):
            a = 2*math.pi*i/5+.3; feder('petal', (x, y, z), (math.cos(a), -.55, math.sin(a)), (0, -1, 0), g, g*.42, m, .03, .25, 0, .7)
        kugelobj('mitte', (x, y-.12, z), g*.16, material('pollen', '#FFC21A', rau=.5), 20)
    for x, y, n, L, w in ((-13, 5.5, 9, 4.6, .62), (-9.5, 7.6, 10, 6.2, .80), (-5.0, 7.4, 10, 6.6, .85), (-.4, 8.2, 11, 7.4, .95), (4.2, 8.6, 10, 7.4, .9), (15.4, 8.4, 11, 7.0, .9), (19.6, 8.6, 11, 8.2, 1.0), (24, 8, 10, 7.0, .9), (-18, 7, 10, 7.0, .85), (12.4, 4.0, 9, 3.4, .5), (-11.7, 1.6, 9, 2.6, .40), (13.6, 1.0, 9, 2.6, .42)): farn(x, y, 0, n, L, w, .95, y > 7)
    for x, y, z, g, f in ((-10.8, 1.0, 1.5, .62, '#FF3F8E'), (-12.4, 4.4, 2.6, .8, '#FF7A1F'), (12.6, .2, 1.7, .65, '#FF3F8E'), (13.8, 3.2, 2.9, .8, '#FFC21A'), (-6.8, 6.2, 3.7, .9, '#FF3F8E'), (16.6, 7.2, 4.3, 1.0, '#FF5A2E'), (-1.6, 6.9, 4.9, .9, '#FF7A1F'), (3.0, 7.2, 6.0, .9, '#FF3F8E')): bluete(x, y, z, g, f)
    gruen = material('liane', '#1C5A24', rau=.7)
    for x, y, L in ((-15, 9, 9), (-11.3, 10, 6), (-7.2, 9.5, 8.6), (-3.1, 11, 6.6), (.8, 10, 5.4), (5.0, 11, 6.2), (17.6, 10, 7.0), (21.2, 9.4, 9.0)):
        z0 = 23; P = [(x+math.sin(k*.9+x)*.35, y, z0-L*k/6, 1) for k in range(7)]; faden('liane', P, gruen, .07)
        for k in np.linspace(.15, 1, 11): farn(x+math.sin(k*6*.9+x)*.35, y-.05, z0-L*k, 3, .85, .20, -.35)
        kugelobj('laterne', (P[-1][0], y, z0-L-.42), (.36, .36, .44), material('glut', (1, 1, 1), leuchten=5, leuchtfarbe='#FF9A2E'), 32); drehkoerper('kappe', [(0, .50), (.14, .48), (.34, .30), (.36, .24)], material('kupfer', (.95, .45, .20), metall=1, rau=.3), 32).location = (P[-1][0], y, z0-L-.42)
    for i, (x, y, z, p) in enumerate(S):                          # Moos und Steine am Fuß der Stufen
        if i % 2 == 0: q = Vector((x, y, 0))+Vector((math.sin(p), -math.cos(p), 0))*(TIEF/2+.35); kugelobj('fels', (q.x+rng.uniform(-.3, .3), q.y, 0), (rng.uniform(.35, .6), .35, rng.uniform(.18, .34)), stein, 20)
    lampen([(rng.uniform(-20, 23), rng.uniform(-7, 9), rng.uniform(.8, 19)) for _ in range(150)], .062, material('funke', (1, 1, 1), leuchten=9, leuchtfarbe='#D2FF4A'))

def strahlpunkt(u, v, weit):
    """Weltpunkt, der im Bild bei (u, v) liegt (Anteile von links oben)"""
    bpy.context.view_layer.update(); sc = bpy.context.scene; c = sc.camera; f = c.data.view_frame(scene=sc); m = c.matrix_world
    ro, ru, lu, lo = f; p = lo+(ro-lo)*u+(lu-lo)*v; d = (m @ p)-m.translation; return m.translation+d.normalized()*weit

def extra_weltraum(S, mitte):
    rng = np.random.default_rng(11); start = bpy.context.scene.render.resolution_y > bpy.context.scene.render.resolution_x
    PL, RAK, MOND, BLAU = ((.17, .285), (.88, .505), (.40, .245), (.93, .20)) if start else ((.165, .300), (.425, .440), (.335, .150), (.525, .290))
    # Nebel als leuchtende Wand
    bpy.ops.mesh.primitive_plane_add(size=1, location=(30, 90, 22), rotation=(math.pi/2, 0, 0)); o = bpy.context.object; o.scale = (330, 150, 1)
    m = bpy.data.materials.new('nebel'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); out = n.new('ShaderNodeOutputMaterial'); em = n.new('ShaderNodeEmission'); em.inputs[1].default_value = 1
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (5.4, 2.7, 1); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.5; no.inputs['Detail'].default_value = 9; no.inputs['Distortion'].default_value = 1.1
    ra = n.new('ShaderNodeValToRGB'); e = ra.color_ramp.elements; e[0].position = .40; e[0].color = (.0015, .0015, .010, 1); e[1].position = .80; e[1].color = (.22, .55, .85, 1)
    for p_, c_ in ((.50, (.012, .010, .085)), (.58, (.085, .020, .24)), (.67, (.34, .05, .34))): x = e.new(p_); x.color = (*c_, 1)
    l.new(tc.outputs['UV'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs[0]); l.new(no.outputs[0], ra.inputs[0]); l.new(ra.outputs[0], em.inputs[0]); l.new(em.outputs[0], out.inputs[0]); o.data.materials.append(m)
    for anz, r0, st_ in ((1500, .06, 4), (420, .11, 6), (70, .19, 8)): lampen([(rng.uniform(-80, 130), rng.uniform(70, 82), rng.uniform(-16, 72)) for _ in range(anz)], r0, material('stern', (1, 1, 1), leuchten=st_, leuchtfarbe=('#FFFFFF', '#BFD8FF', '#FFE6B0')[(anz < 1000)+(anz < 100)]))
    # Ringplanet, Mond, blauer Planet
    def planet(ort, r, farben, skala=(0, 0, 3.2), rau_=.6):
        m = material('planet', '#FFFFFF', rau=rau_); n, l, b = knoten(m); tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = skala; no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 5; ra = n.new('ShaderNodeValToRGB'); e = ra.color_ramp.elements
        e[0].position = .30; e[0].color = (*srgb(farben[0]), 1); e[1].position = .72; e[1].color = (*srgb(farben[-1]), 1)
        for i_, f_ in enumerate(farben[1:-1]): x = e.new(.30+.42*(i_+1)/(len(farben)-1)); x.color = (*srgb(f_), 1)
        l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs[0]); l.new(no.outputs[0], ra.inputs[0]); l.new(ra.outputs[0], b.inputs['Base Color']); return kugelobj('planet', ort, r, m, 96)
    ort1 = strahlpunkt(*PL, 58 if start else 92); p1 = planet(ort1, 3.3 if start else 4.3, ('#B85A1E', '#FFC98A', '#E08A3C', '#FFE9C8')); p1.rotation_euler = (.25, .42, 0)
    for r1, r2, f_ in ((6.0, 7.4, '#E8B878'), (7.6, 8.9, '#B07ADF'), (9.05, 9.5, '#FFE0B0')): k = drehkoerper('planetenring', [(r1*(.72 if start else .935), 0), (r2*(.72 if start else .935), .02)], material('pr', f_, rau=.6, leuchten=.12, leuchtfarbe=f_), 160); k.location = ort1; k.rotation_euler = (.38, .42, 0)
    planet(strahlpunkt(*BLAU, 60 if start else 95), 1.5 if start else 2.6, ('#0F4FB8', '#2FA8E8', '#BFF0FF'), (1.6, 1.6, 1.6)); planet(strahlpunkt(*MOND, 60 if start else 95), 1.1 if start else 2.0, ('#7A7590', '#A9A4BE', '#D8D4E6'), (2.4, 2.4, 2.4), .9)
    flaeche(ort1+Vector((-26, -26, 16)), ort1, 30000, (1, .93, .85), 9)
    # Rakete
    R = []; weiss = material('rw', '#F4F2FF', rau=.25, lack=.7); rot = material('rr', '#E5236F', rau=.25, lack=.7); gold = material('rg', (1, .70, .24), metall=1, rau=.2)
    R += [drehkoerper('rumpf', [(0, 3.4), (.16, 3.25), (.42, 2.75), (.62, 2.05), (.70, 1.3), (.62, .55), (.46, .12), (.40, 0)], weiss, 64), drehkoerper('spitze', [(0, 3.42), (.17, 3.27), (.43, 2.77), (.55, 2.42)], rot, 64), drehkoerper('duese', [(.40, .02), (.46, -.18), (.38, -.20)], gold, 48), kugelobj('fenster', (0, -.60, 1.75), (.24, .10, .24), material('glas', '#35D6FF', rau=.05, lack=1, leuchten=.5, leuchtfarbe='#35D6FF'), 32)]
    q = drehkoerper('rahmen', [(.23, -.03), (.30, -.03), (.32, .02), (.30, .06), (.23, .06)], gold, 48); bpy.context.view_layer.update(); q.matrix_world = Matrix.Translation((0, -.63, 1.75)) @ Matrix.Rotation(math.pi/2, 4, 'X'); R.append(q)
    for a in (0, 2.09, 4.19): R.append(feder('flosse', (math.cos(a+.5)*.42, math.sin(a+.5)*.42, .75), (math.cos(a+.5)*.75, math.sin(a+.5)*.75, -.85), (-math.sin(a+.5), math.cos(a+.5), 0), 1.25, .30, rot, .05, 0, 0, .8))
    R.append(drehkoerper('flamme', [(.34, -.2), (.30, -.6), (.16, -1.2), (0, -1.9)], material('flamme', (1, 1, 1), leuchten=9, leuchtfarbe='#FF8A1F'), 32))
    bpy.context.view_layer.update(); ort2 = strahlpunkt(*RAK, 27 if start else 57); m_ = Matrix.LocRotScale(ort2, Euler((0, math.radians(24 if start else 38), 0)), Vector((.62 if start else 1.0,)*3)); flaeche(ort2+Vector((-4, -6, 4)), ort2, 700, (1, .95, .9), 2)
    for o in R: o.matrix_world = m_ @ o.matrix_world
    # Leuchtkreise im Boden
    for r_ in (3.4, 5.2, 7.4, 10, 13, 16.5): k = drehkoerper('kreis', [(r_-.025, .012), (r_+.025, .012)], material('kreis', (1, 1, 1), leuchten=1.6, leuchtfarbe='#2FA8FF'), 200); k.location = (mitte.x-2, mitte.y-4, 0)

EXTRA = dict(winter=extra_winter, dschungel=extra_dschungel, weltraum=extra_weltraum)

def buehne(thema='theater', zahlen=True, strahlen=True):
    T = THEMEN[thema]
    S = pfad(); gold = material('gold', (1, .68, .22), metall=1, rau=.22)
    boden = material('boden', T['boden'], rau=T['brau'], lack=.5, lackrau=.04, spec=.6)
    bpy.ops.mesh.primitive_plane_add(size=160, location=(0, 0, 0)); bpy.context.object.data.materials.append(boden)
    block = material('block', T['block'], rau=.22, lack=.6, lackrau=.06); tritt = material('tritt', T['tritt'], rau=.16, lack=.7, lackrau=.04, leuchten=T['tleucht'][1], leuchtfarbe=T['tleucht'][0])
    led = material('led', (1, 1, 1), leuchten=7, leuchtfarbe=T['led']); ledgold = material('ledgold', (1, 1, 1), leuchten=9, leuchtfarbe='#FFC24A')
    zahl = material('zahl', (1, .74, .28), metall=.6, rau=.25, leuchten=1.6, leuchtfarbe='#FFC04A')
    tafel = verlauf('tafel', *T['tafel']); leiste = material('leiste', (1, .66, .2), metall=1, rau=.25)
    for i, (x, y, z, phi) in enumerate(S):
        dr = (0, 0, phi); vorn = Vector((math.sin(phi), -math.cos(phi), 0)); sicher = i in (4, 9, 14)
        quader('block', (BREIT+.02, TIEF, z-.07), (x, y, (z-.07)/2), block, .02, 2, dr)
        quader('tritt', (BREIT+.06, TIEF+.10, .10), (x, y, z-.05), tritt, .03, 3, dr)
        q = Vector((x, y, 0))+vorn*(TIEF/2+.055)
        quader('led', (BREIT-.02, .03, .045), (q.x, q.y, z-.05), ledgold if sicher else led, 0, 1, dr)
        h_ = min(z-.10, 2.1); q = Vector((x, y, 0))+vorn*(TIEF/2+.012)
        quader('tafel', (BREIT-.10, .012, h_), (q.x, q.y, z-.10-h_/2), tafel, 0, 1, dr)
        for s_ in (-1, 1):
            e = q+Vector((math.cos(phi), math.sin(phi), 0))*(s_*(BREIT/2-.025)); quader('leiste', (.028, .03, z-.1), (e.x, e.y, (z-.1)/2), leiste, 0, 1, dr)
        if zahlen:
            q = Vector((x, y, 0))+vorn*(TIEF/2+.02); g = .46 if len(PREISE[i]) < 6 else .385
            text(PREISE[i], (q.x, q.y, z-.37 if i else z-.28), (math.pi/2, 0, phi), g if i else .32, zahl, LILITA, .015, .006)
    # Podest und großer Taler
    x, y, z, phi = S[-1]; mitte = Vector((x+2.9, y+4.4, z+3.1))
    taler(mitte, 3.7, (math.radians(5), 0, math.radians(-17)), .04)
    warm = material('warm', (1, 1, 1), leuchten=7, leuchtfarbe='#FFA938'); ring = material('ring', T['ring'], rau=.25, lack=.6)
    R = 4.75; o = drehkoerper('ring', [(R-.42, 0), (R-.42, .30), (R-.34, .38), (R+.34, .38), (R+.42, .30), (R+.42, 0)], ring, 160)
    o2 = [drehkoerper('leiste', [(R+k-.05, .36), (R+k, .43), (R+k+.05, .36)], gold, 160) for k in (-.38, .38)]
    lp = lampen([(R*math.cos(a), R*math.sin(a), .46) for a in np.linspace(0, 2*math.pi, 44, endpoint=False)], .165, warm)
    bpy.context.view_layer.update(); m = Matrix.Translation(mitte+Vector((0, .75, 0))) @ Matrix.Rotation(math.pi/2, 4, 'X')
    for q in [o, lp]+o2: q.matrix_world = m @ q.matrix_world
    # Vorhang
    if T['samt']: vorhang(-34, 42, 15.5, 26, material('samt', T['samt'], rau=.8, sheen=.5, sheenfarbe=T['sheen'], spec=.15))
    # Lichterketten
    kette = material('kette', (1, 1, 1), leuchten=5.5, leuchtfarbe=T['kette'] or '#7FE6FF'); pts = []
    for (xa, za, xb, zb, d, yy) in ((-22, 15, -7, 15.5, 2.6, 11), (-7, 15.5, 7, 15, 2.4, 11), (7, 15, 24, 15.5, 2.9, 11), (-18, 18.5, 2, 18, 3.0, 13), (2, 18, 24, 19, 3.2, 13)):
        for u in np.linspace(0, 1, 22, endpoint=False): pts.append((xa+(xb-xa)*u, yy, za+(zb-za)*u-d*4*u*(1-u)))
    if T['kette']: lampen(pts, .13, kette)
    if thema in EXTRA: EXTRA[thema](S, mitte)
    # Lampenreihe am Bühnenrand
    lampen([(x_, -3.6-.012*(x_+2)**2*-.35, .16) for x_ in np.arange(-26, 30, .95)], .12, kette)
    # Licht
    umgebung((.015, .006, .04), .16)
    flaeche((-9, -16, 15), (0, 1, 3), 3400, T['licht'][0], 5); flaeche((16, -15, 11), (4, 2, 4), 2300, T['licht'][1], 6)
    spot((-2, -12, 21), mitte, 3600, (1, .80, .55), 34, .8, 1.2)
    for x_, f in zip((-15, -5, 4, 15, 23), T['oben'] if T['samt'] else ()): flaeche((x_, 12.2, .4), (x_, 15.6, 6), 330, f, 2.4, 1.0)
    flaeche((x+3, y+2.2, z+.6), mitte, 260, (1, .72, .35), 4)
    if strahlen:
        for (a, b, k), f in zip((((-13, 9, 22), (-7, 2, 0), .32), ((-3, 10, 23), (-1, 1, 0), .22), ((18, 10, 22), (9, 3, 0), .28), ((9, 11, 23), (3, 2, 0), .22)), T['strahl']): lichtkegel(a, b, .25, 2.6, f, k)
    return S, mitte

def nur_fuer(lichter, wurzel):
    """Diese Lampen beleuchten nur die Figur und spiegeln sich nicht im Boden"""
    c = bpy.data.collections.new('nur'); 
    for o in wurzel.children_recursive: c.objects.link(o)
    for l in lichter: l.light_linking.receiver_collection = c

def punkt(p):
    """Weltpunkt -> Anteil im Bild (x von links, y von oben)"""
    from bpy_extras.object_utils import world_to_camera_view as f
    bpy.context.view_layer.update(); q = f(bpy.context.scene, bpy.context.scene.camera, Vector(p)); return round(q.x, 4), round(1-q.y, 4)

def kamera_spiel(): return kamera((-.6, -52, 17.5), (.35, 0, 5.75), 64.5, verschub=(0, .072))
def kamera_start(): return kamera((-13.5, -23, 3.6), (1.2, 0, 6.3), 37, verschub=(.02, -.135))

def gluehen(pfad, ziel, staerke=.55, schwelle=.80, radien=(4, 14, 42), breite=None, guete=None):
    """Überstrahlen der Lampen wie bei einer echten Kamera"""
    from PIL import Image, ImageFilter
    im = Image.open(pfad); a = im.getchannel('A') if im.mode == 'RGBA' else None; im = im.convert('RGB'); f = im.width/1000
    x = np.asarray(im, np.float32)/255; h = x.max(2, keepdims=True); m = np.clip((h-schwelle)/(1-schwelle), 0, 1)**1.5
    warm = x*np.array([1, .86, .66], np.float32); q = Image.fromarray((np.clip(warm*m, 0, 1)*255).astype(np.uint8)); g = np.zeros_like(x)
    for r_, w_ in zip(radien, (.8, .7, .75)): g += np.asarray(q.filter(ImageFilter.GaussianBlur(r_*f)), np.float32)/255*w_
    x = 1-(1-x)*(1-np.clip(g*staerke, 0, 1)); o = Image.fromarray((np.clip(x, 0, 1)*255).astype(np.uint8))
    if a: o.putalpha(a)
    if breite: o = o.resize((breite, round(o.height*breite/o.width)), Image.LANCZOS)
    o.save(ziel, **({'quality': guete, 'method': 6} if guete else {}))

if __name__ == '__main__':
    import json
    was, thema = sys.argv[1], sys.argv[2]; pr, sk = int(sys.argv[3]), int(sys.argv[4]); zu = 'zu' in sys.argv
    s = neu(2240, 1680, pr, skala=sk) if was == 'spiel' else neu(1080, 2336, pr, skala=sk)
    (kamera_spiel if was == 'spiel' else kamera_start)(); S, mitte = buehne(thema); name = f'{was}_{thema}'
    if was == 'spiel':
        J = []
        for x, y, z, p in S:
            u = Vector((math.cos(p), math.sin(p), 0)); w = Vector((-math.sin(p), math.cos(p), 0)); m_ = Vector((x, y, z)); b2, t2, h2 = BREIT/2, TIEF/2+.05, min(z-.1, 2.1)
            J.append(dict(mitte=punkt(m_), tritt=[punkt(m_+u*(a_*b2)+w*(c_*t2)) for a_, c_ in ((-1, -1), (1, -1), (1, 1), (-1, 1))], tafel=[punkt(m_+u*(a_*b2)-w*t2+Vector((0, 0, h_))) for a_, h_ in ((-1, -.03), (1, -.03), (1, -h2), (-1, -h2))]))
        json.dump(dict(stufen=J, taler=punkt(mitte)), open('stufen.json', 'w'))
    else:
        GO = Vector((-7.45, -11.15, 0)); g = gloria('gruss_zu' if zu else 'gruss'); g.location = GO; g.rotation_euler = (0, 0, math.radians(-16)); g.scale = (.98,)*3
        for art, i, dy in (('fuchs', 7, -.3), ('frosch', 8, .3), ('pinguin', 9, -.3), ('schwein', 10, .3), ('loewe', 11, -.2), ('hase', 13, 0)):
            x, y, z, phi = S[i]; figur(art, (x-math.sin(phi)*-dy, y+dy*math.cos(phi)-.55, z), phi-.35, .72)
        z_ = GO+Vector((0, 0, 2.7)); licht_ = [flaeche(z_+Vector((-4.6, -7, 3.4)), z_, 520, (1, .90, .82), 2), flaeche(z_+Vector((3.9, 2.8, 2.6)), z_, 620, (.42, .5, 1), 1.5, 3), flaeche(z_+Vector((-3.6, 3.2, 2.2)), z_, 520, (1, .32, .62), 1.5, 3)]; nur_fuer(licht_, g)
        if zu:                                                     # nur das Augenfeld neu rechnen
            s.render.use_border = True; s.render.use_crop_to_border = True; bx = (.10, .42, .455, .575); s.render.border_min_x, s.render.border_max_x = bx[0], bx[1]; s.render.border_min_y, s.render.border_max_y = 1-bx[3], 1-bx[2]; name += '_zu'
    rendern(f'{name}.png')
    if not zu: gluehen(f'{name}.png', f'{name}_g.png')
