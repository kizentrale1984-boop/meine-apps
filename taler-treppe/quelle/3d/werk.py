"""Werkzeugkasten: weiche Formen (Abstandsfunktionen) -> Netz -> Blender, dazu Material, Licht und Rendern."""
import bpy, math, time, sys, os
import numpy as np
from mathutils import Vector, Matrix, Euler
from skimage import measure

# ---------- Grundgerüst ----------
def neu(breite, hoehe, proben=48, durchsichtig=False, skala=100):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device = 'CPU'; c.samples = proben; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.use_adaptive_sampling = True; c.adaptive_threshold = 0.015
    c.max_bounces = 8; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transmission_bounces = 6; c.transparent_max_bounces = 12
    c.sample_clamp_indirect = 6; c.caustics_reflective = False; c.caustics_refractive = False
    s.render.resolution_x = breite; s.render.resolution_y = hoehe; s.render.resolution_percentage = skala
    s.render.film_transparent = durchsichtig
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA' if durchsichtig else 'RGB'
    s.view_settings.view_transform = 'Filmic'
    try: s.view_settings.look = 'Very High Contrast'
    except Exception as e: print('look', e)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.02, 0.012, 0.05, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 1
    return s

def rendern(pfad):
    s = bpy.context.scene; s.render.filepath = os.path.abspath(pfad)
    t = time.time(); bpy.ops.render.render(write_still=True)
    print(f'>> {os.path.basename(pfad)} in {time.time()-t:.0f}s', flush=True)

def kamera(ort, ziel, brennweite=50, rolle=0, blende=None, fokus=None, verschub=(0, 0)):
    d = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', d); bpy.context.collection.objects.link(o)
    o.location = ort
    q = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y')
    o.rotation_euler = (q.to_matrix() @ Matrix.Rotation(rolle, 3, 'Z')).to_euler()
    d.lens = brennweite; d.clip_end = 500; d.shift_x, d.shift_y = verschub
    if blende:
        d.dof.use_dof = True; d.dof.aperture_fstop = blende
        d.dof.focus_distance = (Vector(fokus or ziel) - Vector(ort)).length
    bpy.context.scene.camera = o
    return o

def flaeche(ort, ziel, staerke, farbe=(1, 1, 1), groesse=1.0, hoch=None, eltern=None, sichtbar=False):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = staerke; d.color = farbe; d.size = groesse
    if hoch: d.shape = 'RECTANGLE'; d.size_y = hoch
    o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o)
    o.location = ort; o.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = sichtbar
    return o

def spot(ort, ziel, staerke, farbe=(1, 1, 1), winkel=40, weich=.5, radius=.2):
    d = bpy.data.lights.new('s', 'SPOT'); d.energy = staerke; d.color = farbe
    d.spot_size = math.radians(winkel); d.spot_blend = weich; d.shadow_soft_size = radius
    o = bpy.data.objects.new('s', d); bpy.context.collection.objects.link(o)
    o.location = ort; o.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    return o

# ---------- Material ----------
def srgb(h):
    h = h.lstrip('#'); v = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in v)

def material(name, farbe=(.8, .8, .8), metall=0, rau=.5, lack=0, lackrau=.05, film=0, filmior=1.4, leuchten=0, leuchtfarbe=None,
             sheen=0, sheenfarbe=(1, 1, 1), attribut=None, spec=.5, streu=0, streufarbe=(1, .4, .3), durchsicht=0, ior=1.45):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; b = n['Principled BSDF']; i = b.inputs
    if isinstance(farbe, str): farbe = srgb(farbe)
    if isinstance(leuchtfarbe, str): leuchtfarbe = srgb(leuchtfarbe)
    if isinstance(sheenfarbe, str): sheenfarbe = srgb(sheenfarbe)
    i['Base Color'].default_value = (*farbe, 1); i['Metallic'].default_value = metall; i['Roughness'].default_value = rau
    i['Coat Weight'].default_value = lack; i['Coat Roughness'].default_value = lackrau
    i['Specular IOR Level'].default_value = spec; i['IOR'].default_value = ior
    i['Thin Film Thickness'].default_value = film; i['Thin Film IOR'].default_value = filmior
    i['Sheen Weight'].default_value = sheen; i['Sheen Tint'].default_value = (*sheenfarbe, 1); i['Sheen Roughness'].default_value = .4
    i['Transmission Weight'].default_value = durchsicht
    if streu:
        i['Subsurface Weight'].default_value = streu; i['Subsurface Radius'].default_value = streufarbe; i['Subsurface Scale'].default_value = .12
    if leuchten:
        i['Emission Color'].default_value = (*(leuchtfarbe or farbe), 1); i['Emission Strength'].default_value = leuchten
    if attribut:
        a = n.new('ShaderNodeVertexColor'); a.layer_name = attribut
        m.node_tree.links.new(a.outputs['Color'], i['Base Color'])
    return m

def knoten(m): return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']

def glitzer(m, groesse=26, staerke=.8):
    """Pailletten: jede Zelle bekommt eine eigene Neigung"""
    n, l, b = knoten(m)
    tc = n.new('ShaderNodeTexCoord'); v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = groesse
    v.inputs['Randomness'].default_value = .55
    l.new(tc.outputs['Object'], v.inputs['Vector'])
    sub = n.new('ShaderNodeVectorMath'); sub.operation = 'SUBTRACT'; sub.inputs[1].default_value = (.5, .5, .5)
    l.new(v.outputs['Color'], sub.inputs[0])
    sc = n.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs['Scale'].default_value = staerke
    l.new(sub.outputs[0], sc.inputs[0])
    g = n.new('ShaderNodeNewGeometry'); ad = n.new('ShaderNodeVectorMath'); ad.operation = 'ADD'
    l.new(g.outputs['Normal'], ad.inputs[0]); l.new(sc.outputs[0], ad.inputs[1])
    no = n.new('ShaderNodeVectorMath'); no.operation = 'NORMALIZE'; l.new(ad.outputs[0], no.inputs[0])
    l.new(no.outputs[0], b.inputs['Normal'])
    return m

def rauschen(m, skala=8, strecke=(1, 1, 1), staerke=.15, abstand=.02, detail=3):
    n, l, b = knoten(m)
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = strecke
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = skala; no.inputs['Detail'].default_value = detail
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = staerke; bu.inputs['Distance'].default_value = abstand
    l.new(tc.outputs['Object'], mp.inputs['Vector']); l.new(mp.outputs[0], no.inputs['Vector'])
    l.new(no.outputs['Fac'] if 'Fac' in no.outputs else no.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    return m

# ---------- Abstandsfunktionen; p hat die Form (N,3) ----------
def V(*a): return np.array(a, dtype=np.float32)
def kugel(p, c, r): return np.linalg.norm(p-V(*c), axis=1)-r
def ellipsoid(p, c, r):
    q = (p-V(*c)); k0 = np.linalg.norm(q/V(*r), axis=1); k1 = np.linalg.norm(q/(V(*r)**2), axis=1)
    return k0*(k0-1)/np.maximum(k1, 1e-6)
def kapsel(p, a, b, ra, rb=None):
    """Kegelstumpf mit runden Enden (vereinfacht)"""
    rb = ra if rb is None else rb
    a, b = V(*a), V(*b); pa = p-a; ba = b-a
    h = np.clip((pa@ba)/max(float(ba@ba), 1e-9), 0, 1)
    return np.linalg.norm(pa-h[:, None]*ba, axis=1)-(ra+(rb-ra)*h)
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.clip(.5+.5*(b-a)/k, 0, 1); return b+(a-b)*h-k*h*(1-h)
def smax(a, b, k): return -smin(-a, -b, k)
def drehen(p, achse, w, um=(0, 0, 0)):
    m = np.array(Matrix.Rotation(-w, 3, achse), dtype=np.float32); c = V(*um)
    return (p-c)@m.T+c
def kurve(punkte, n=24):
    """Glatte Kurve durch die Punkte (Catmull-Rom); Punkte dürfen zusätzliche Werte wie den Radius tragen"""
    P = np.array(punkte, dtype=np.float32); P = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]])
    out = []; m = len(P)-3
    for i in range(m):
        t = np.linspace(0, 1, n//m+1, endpoint=(i == m-1), dtype=np.float32)[:, None]
        a, b, c, d = P[i], P[i+1], P[i+2], P[i+3]
        out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.vstack(out)
def schlauch(p, punkte, n=20):
    K = kurve(punkte, n); d = None
    for a, b in zip(K[:-1], K[1:]):
        e = kapsel(p, a[:3], b[:3], a[3], b[3]); d = e if d is None else np.minimum(d, e)
    return d

def netz(name, f, grenzen, res, mat=None, farbe=None, glatt=True):
    """Abstandsfunktion f abtasten und als Netz in die Szene stellen"""
    (x0, x1), (y0, y1), (z0, z1) = grenzen
    xs, ys, zs = (np.arange(a, b+res, res, dtype=np.float32) for a, b in grenzen)
    F = np.empty((len(xs), len(ys), len(zs)), dtype=np.float32)
    YZ = np.stack(np.meshgrid(ys, zs, indexing='ij'), -1).reshape(-1, 2)
    block = 8
    for i in range(0, len(xs), block):
        xx = xs[i:i+block]; p = np.empty((len(xx)*len(YZ), 3), dtype=np.float32)
        p[:, 0] = np.repeat(xx, len(YZ)); p[:, 1:] = np.tile(YZ, (len(xx), 1))
        F[i:i+block] = f(p).reshape(len(xx), len(ys), len(zs))
    if F.min() > 0 or F.max() < 0: raise ValueError(name+': leer')
    v, t, _, _ = measure.marching_cubes(F, 0, spacing=(res, res, res)); v += np.array([x0, y0, z0]); v = v.astype(np.float32)
    # Punkte noch einmal genau auf die Oberfläche ziehen und Normalen berechnen
    e = res*.5; E = np.eye(3, dtype=np.float32)*e
    N = np.stack([f(v+E[k])-f(v-E[k]) for k in range(3)], 1); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    v = v-N*np.clip(f(v), -res, res)[:, None]
    return netz_roh(name, v, t[:, ::-1], mat, N, farbe(v) if farbe else None)

def netz_roh(name, v, t, mat=None, normalen=None, farben=None, glatt=True):
    me = bpy.data.meshes.new(name)
    v = np.asarray(v, dtype=np.float32); t = np.asarray(t, dtype=np.int32); k = t.shape[1]
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel())
    me.loops.add(t.size); me.loops.foreach_set('vertex_index', t.ravel())
    me.polygons.add(len(t)); me.polygons.foreach_set('loop_start', np.arange(0, t.size, k, dtype=np.int32))
    me.update(calc_edges=True); me.validate()
    if glatt: me.shade_smooth()
    if farben is not None:
        a = me.color_attributes.new('f', 'FLOAT_COLOR', 'POINT')
        a.data.foreach_set('color', np.hstack([farben, np.ones((len(v), 1))]).astype(np.float32).ravel())
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if mat: me.materials.append(mat)
    return o

def drehkoerper(name, profil, mat=None, n=96, glatt=True, winkel=(0, 2*math.pi)):
    """profil: Liste (radius, höhe)"""
    P = np.array(profil, dtype=np.float32); m = len(P); zu = abs(winkel[1]-winkel[0]-2*math.pi) < 1e-6
    a = np.linspace(*winkel, n, endpoint=not zu)
    v = np.array([[r*math.cos(w), r*math.sin(w), z] for w in a for r, z in P], dtype=np.float32)
    f = [[i*m+j, ((i+1) % n)*m+j, ((i+1) % n)*m+j+1, i*m+j+1] for i in range(n if zu else n-1) for j in range(m-1)]
    return netz_roh(name, v, np.array(f), mat, glatt=glatt)

def quader(name, groesse, ort, mat, rund=.03, seg=3, drehung=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=ort, rotation=drehung); o = bpy.context.object; o.name = name
    o.scale = groesse; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if rund:
        b = o.modifiers.new('b', 'BEVEL'); b.width = rund; b.segments = seg; b.harden_normals = False
        o.data.shade_smooth()
        w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = False
    o.data.materials.append(mat); return o

def kugelobj(name, ort, r, mat, seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg//2, radius=1, location=ort); o = bpy.context.object; o.name = name
    o.scale = r if hasattr(r, '__len__') else (r, r, r); o.data.shade_smooth(); o.data.materials.append(mat); bpy.context.view_layer.update(); return o

def gruppe(name, objekte, ort=(0, 0, 0), drehung=(0, 0, 0), skala=1):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e)
    for o in objekte:
        if o.parent is None: o.parent = e
    e.location = ort; e.rotation_euler = drehung; e.scale = (skala,)*3
    return e

def umgebung(sichtbar=(.05, .025, .13), staerke=1.0, oben=(1.5, 1.15, .85), mitte=(.55, .34, .95), unten=(.16, .07, .28)):
    """Kamera sieht nur die ruhige Farbe, Spiegelungen und Schatten bekommen einen weichen Studiohimmel"""
    w = bpy.context.scene.world; n, l = w.node_tree.nodes, w.node_tree.links; n.clear()
    out = n.new('ShaderNodeOutputWorld'); mix = n.new('ShaderNodeMixShader'); lp = n.new('ShaderNodeLightPath')
    a = n.new('ShaderNodeBackground'); b = n.new('ShaderNodeBackground'); b.inputs[0].default_value = (*sichtbar, 1)
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); mr = n.new('ShaderNodeMapRange')
    l.new(tc.outputs['Generated'], sp.inputs[0]); mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1; l.new(sp.outputs['Z'], mr.inputs[0]); l.new(mr.outputs[0], r.inputs[0])
    e = r.color_ramp.elements; e[0].color = (*[x/2 for x in unten], 1); e[1].color = (*[x/2 for x in oben], 1); e[1].position = .95
    x = e.new(.5); x.color = (*[x/2 for x in mitte], 1); a.inputs[1].default_value = 2*staerke; l.new(r.outputs[0], a.inputs[0])
    l.new(lp.outputs['Is Camera Ray'], mix.inputs[0]); l.new(a.outputs[0], mix.inputs[1]); l.new(b.outputs[0], mix.inputs[2]); l.new(mix.outputs[0], out.inputs[0])
