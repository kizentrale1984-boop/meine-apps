# Einzelteile, alle mit derselben Parallel-Kamera. Ergebnis: roh/*.png + meta
import sys,json,time;sys.path.insert(0,'/home/claude/render')
import teile as t
from teile import *
os.makedirs(D+'roh',exist_ok=True)
K=60
d=Vector((-.40,-.78,1.0)).normalized();re=Vector((0,0,1)).cross(d).normalized();ob=d.cross(re)
def foto(n,mitte,wcm,hcm,sam=40,unsicht=(),k=K):
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=sam;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.render.film_transparent=True
    w,h=int(wcm*k),int(hcm*k);sc.render.resolution_x=w;sc.render.resolution_y=h;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
    m=Vector(mitte);c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(w,h)/k;c.clip_end=500;o=bpy.data.objects.new('c',c);o.location=m+d*80;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();sc.collection.objects.link(o);sc.camera=o
    wo=bpy.data.worlds.new('w');sc.world=wo;wo.use_nodes=True;g=next(x for x in wo.node_tree.nodes if x.type=='BACKGROUND');g.inputs[0].default_value=(.55,.62,.7,1);g.inputs[1].default_value=.4
    for pos,gr,en,co in(((-14,-10,34),14,9500,(1,.95,.88)),((34,16,28),10,5200,(.85,.92,1)),((10,34,16),16,3800,(1,1,1))):
        l=bpy.data.lights.new('l','AREA');l.size=gr;l.energy=en;l.color=co;q=bpy.data.objects.new('l',l);q.location=pos;q.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(q)
    sc.render.filepath=D+'roh/'+n+'.png';bpy.ops.render.render(write_still=True)
    meta[n]=[w/2-m.dot(re)*k,h/2+m.dot(ob)*k]  # Weltursprung in Pixel
def alle_unsichtbar(e):
    for c in e.children_recursive:c.visible_camera=False
meta={}
