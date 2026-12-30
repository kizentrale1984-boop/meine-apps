import bpy,math,random,os
from mathutils import Vector
P=2.2; D='/home/claude/render/'
def neu():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global MAT;MAT={}
def mat(n,c,met=0,ro=.5,coat=0,tex=None,trans=0,em=0,bump=0,bs=30,alpha=1):
    if n in MAT:return MAT[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED')
    def s(k,v):
        if k in b.inputs:b.inputs[k].default_value=v
    s('Base Color',(*c,1));s('Metallic',met);s('Roughness',ro);s('Coat Weight',coat);s('Coat Roughness',.12);s('Transmission Weight',trans);s('Alpha',alpha)
    if em:s('Emission Color',(*c,1));s('Emission Strength',em)
    if tex:
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(D+tex);t.links.new(i.outputs[0],b.inputs['Base Color'])
    if bump:
        no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=bs;bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.02;co=t.nodes.new('ShaderNodeTexCoord');t.links.new(co.outputs['Object'],no.inputs['Vector']);t.links.new(no.outputs[0],bu.inputs['Height']);t.links.new(bu.outputs[0],b.inputs['Normal'])
    MAT[n]=m;return m
ST=lambda:mat('stahl',(.78,.78,.76),1,.24)
NI=lambda:mat('nickel',(.80,.78,.72),1,.27,bump=.25,bs=6)
SW=lambda:mat('schwarz',(.018,.019,.021),0,.42,bump=.1,bs=60)
LOT=lambda:mat('lot',(.72,.73,.75),1,.3,bump=.5,bs=8)
def add(o,m,par=None,glatt=True):
    if m:o.data.materials.append(m)
    if glatt and o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    if par:o.parent=par
    return o
def zyl(x,y,z,r,h,m,par=None,bev=.03,v=64,rot=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=h,location=(x,y,z+h/2));o=bpy.context.object
    if rot:o.rotation_euler=rot
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;b.limit_method='ANGLE'
    add(o,m,par);w=o.modifiers.new('n','WEIGHTED_NORMAL');return o
def box(x,y,z,a,b,c,m,par=None,bev=.02):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+c/2));o=bpy.context.object;o.scale=(a,b,c);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=2
    return add(o,m,par,False)
def rr(cx,cy,w,h,r,n=6):
    p=[]
    for sx,sy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n+1):
            a=math.radians(a0+90*i/n);p.append((cx+sx*(w/2-r)+r*math.cos(a),cy+sy*(h/2-r)+r*math.sin(a)))
    return p
kreis=lambda cx,cy,r,n=48:[(cx+r*math.cos(6.28318*i/n),cy+r*math.sin(6.28318*i/n)) for i in range(n)]
def platte(aus,loch,z,d,m,par=None,bev=.0):
    c=bpy.data.curves.new('p','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=d/2-bev;c.bevel_depth=bev
    for pts in[aus]+loch:
        s=c.splines.new('POLY');s.points.add(len(pts)-1);s.use_cyclic_u=True
        for q,(x,y) in zip(s.points,pts):q.co=(x,y,0,1)
    o=bpy.data.objects.new('p',c);o.location=(0,0,z+d/2);bpy.context.collection.objects.link(o);return add(o,m,par)
def kabel(pts,r,m,par=None):
    c=bpy.data.curves.new('k','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for b,p in zip(s.bezier_points,pts):b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
    c.resolution_u=20;o=bpy.data.objects.new('k',c);bpy.context.collection.objects.link(o);return add(o,m,par)
def leer(x=0,y=0,z=0,rot=(0,0,0)):
    o=bpy.data.objects.new('e',None);o.location=(x,y,z);o.rotation_euler=rot;bpy.context.collection.objects.link(o);return o
def zelle(par,x,y,plus,gr='21700',dreh=0,z=0):
    r,h=(1.05,7.0) if gr=='21700' else (.92,6.5)
    e=leer(x,y,z);e.parent=par
    if not plus:e.rotation_euler=(math.pi,0,dreh);e.location=(x,y,z+h)
    else:e.rotation_euler=(0,0,dreh)
    n=96;vs=[];fs=[];uv=[];pr=[(r-.17,h),(r-.06,h-.005),(r-.015,h-.04),(r,h-.09),(r,.09),(r-.015,.04),(r-.06,.005),(r-.14,0)]
    for i in range(n):
        a=6.283185*i/n
        for q,zz in pr:vs.append((q*math.cos(a),q*math.sin(a),zz))
    k=len(pr);me=bpy.data.meshes.new('h')
    for i in range(n):
        for j in range(k-1):
            fs.append((i*k+j,i*k+j+1,((i+1)%n)*k+j+1,((i+1)%n)*k+j));uv+=[(i/n,pr[j][1]/h),(i/n,pr[j+1][1]/h),((i+1)/n,pr[j+1][1]/h),((i+1)/n,pr[j][1]/h)]
    me.from_pydata(vs,[],[tuple(reversed(f)) for f in fs]);u=me.uv_layers.new()
    for f in range(len(fs)):
        for c in range(4):u.data[f*4+c].uv=uv[f*4+3-c]
    o=bpy.data.objects.new('h',me);bpy.context.collection.objects.link(o);add(o,mat('huelle'+gr,(0,.3,.5),0,.32,.5,tex='h'+gr+'.png'),e)
    zyl(0,0,.012,r-.04,h-.1,ST(),e,.05)
    # Pluspol: Becherrand, weisser Ring, Kappe mit Entlueftung
    platte(kreis(0,0,r-.12),[kreis(0,0,r*.60)],h-.075,.055,ST(),e,.015)
    platte(kreis(0,0,r*.82),[kreis(0,0,r*.50)],h-.03,.045,mat('ring',(.86,.87,.84),0,.6),e,.008)
    zyl(0,0,h-.15,r*.56,.09,mat('dunkel',(.03,.03,.03),0,.7),e,.0)
    zyl(0,0,h-.08,r*.44,.13,ST(),e,.035)
    return e
def halter(par,n,p,z,d=.75,gr='21700',m=None):
    r=1.075 if gr=='21700' else .945
    platte(rr((n-1)*P/2,(p-1)*P/2,n*P+.06,p*P+.06,.25),[kreis(i*P,j*P,r,40) for i in range(n) for j in range(p)],z,d,m or SW(),par,.03)
def streifen(par,a,b,p,z,punkte=True,cells=None):
    w=(b-a)*P;cx=(a+b)*P/2;cy=(p-1)*P/2;lo=[]
    for i in range(a,b+1):
        for j in range(p):lo.append(rr(i*P,j*P,.09,.95,.04,3))
    for i in range(a,b):
        for j in range(p-1):lo.append(rr((i+.5)*P,(j+.5)*P,.75,.75,.3))
    for i in range(a,b+1):
        for j in range(p-1):lo.append(rr(i*P,(j+.5)*P,.5,.28,.12))
    platte(rr(cx,cy,w+1.35,(p-1)*P+1.35,.12),lo,z,.022,NI(),par,.004)
    if punkte:
        for i in range(a,b+1):
            for j in range(p):
                if cells and not cells(i,j):continue
                for sx in(-.24,.24):
                    for sy in(-.2,.2):schweiss(par,i*P+sx,j*P+sy,z+.022)
def schweiss(par,x,y,z):
    zyl(x,y,z-.0195,.115,.021,mat('hof',(.42,.33,.24),1,.42),par,0,20);zyl(x,y,z-.018,.062,.021,mat('punkt',(.10,.085,.08),1,.55),par,.006,16)
def bms(par,stecker=True,flip=False,n=13,amp=30):
    _b,_z=globals()["box"],globals()["zyl"]
    fl=(lambda y:6-y) if flip else (lambda y:y)
    def box(x,y,*a,**q):return _b(x,fl(y),*a,**q)
    def zyl(x,y,*a,**q):return _z(x,fl(y),*a,**q)
    p=box(6.5,3,0,13,6,.16,mat('pcbk',(.02,.12,.07),0,.4),par,.02)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(6.5,3,.1615));o=bpy.context.object;o.scale=(12.96,5.96,1);add(o,mat('pcb',(0,.3,.2),0,.28,.4,tex=f'pcb{n}_{amp}.png' if flip else 'pcb.png'),par,False)
    def tplane(x,y,z,a,b,t):
        bpy.ops.mesh.primitive_plane_add(size=1,location=(x,fl(y),z));q=bpy.context.object;q.scale=(a,b,1);add(q,mat('t'+t,(0,0,0),0,.5,tex=t),par,False)
    for i in range(8 if amp==30 else 5): # MOSFETs mit Kuehlfahne
        x=1.75+i*(.92 if amp==30 else 1.4)
        box(x,5.05,.17,.72,.95,.09,LOT(),par,.02);box(x,4.72,.20,.70,.62,.24,mat('ic',(.02,.02,.022),0,.45),par,.03);tplane(x,4.72,.443,.6,.5,'fet.png')
        for s in(-.23,.23):box(x+s,4.27,.17,.1,.36,.06,LOT(),par,.01)
    for i in range(4 if amp==30 else 3): # Messwiderstaende
        y=4.05+i*.42;x=9.55;box(x,y,.17,.68,.33,.07,mat('ic',(0,0,0)),par,.01);tplane(x,y,.2425,.44,.28,'r004.png')
        for s in(-.3,.3):box(x+s,y,.165,.12,.34,.085,LOT(),par,.01)
    for x in(.75,10.9,12.1): # Loetflaechen
        box(x,5.15,.16,.95,1.1,.012,mat('gold',(.85,.6,.25),1,.3),par,.003)
    for i in range(n):
        x=.85+i*11.57/n;box(x,2.65,.17,.56,.3,.07,mat('ic',(0,0,0)),par,.01);tplane(x,2.65,.2425,.36,.26,'r101.png')
        for s in(-.25,.25):box(x+s,2.65,.165,.09,.31,.085,LOT(),par,.01)
        box(x,2.1,.19,.3,.17,.11,mat('ic',(0,0,0)),par,.015)
        for s in(-.1,0,.1):
            for q in(-.13,.13):box(x+s,2.1+q,.165,.045,.09,.04,LOT(),par,0)
        for k,(a,b) in enumerate(((-.2,1.72),(.05,1.72),(.24,1.72))):
            box(x+a,b,.165,.16,.085,.055,mat('kond',(.45,.32,.2),0,.5) if k%2 else mat('ic',(0,0,0)),par,.006)
            for s in(-.08,.08):box(x+a+s,b,.163,.035,.09,.06,LOT(),par,0)
    # Balancer-Buchse, 14 polig, Raster 2,5 mm
    we=mat('weiss',(.83,.82,.76),0,.38);n=n+1;bx=lambda i:5.625+(i-(n-1)/2)*.25;y=.55;L=n*.25+.25
    box(5.625,y,.165,L,.62,.12,we,par,.02)
    for s in(-.285,.285):box(5.625,y+s,.165,L,.055,.68,we,par,.01)
    for s in(5.625-L/2+.03,5.625+L/2-.03):box(s,y,.165,.06,.62,.68,we,par,.01)
    for i in range(n):box(bx(i),y,.2,.05,.05,.5,mat('gold',(0,0,0)),par,0)
    box(10.4,1.0,.19,.62,.5,.14,mat('ic',(0,0,0)),par,.02);zyl(11.6,1.1,.17,.36,.5,mat('elko',(.05,.06,.12),0,.3,.3),par,.04);zyl(11.6,1.1,.6,.31,.075,ST(),par,.02)
    if stecker:
        box(5.625,y,.42,3.6,.46,.62,we,par,.03)
    return bx,fl(y)
BAL=[(.02,.02,.02),(.75,.75,.72),(.8,.25,.03),(.75,.62,.02),(.03,.38,.10),(.03,.14,.55),(.25,.05,.38),(.75,.75,.72),(.8,.25,.03),(.75,.62,.02),(.03,.38,.10),(.03,.14,.55),(.25,.05,.38),(.7,.02,.02)]
silikon=lambda i:mat('bal%d'%i,BAL[i],0,.45)
ROT=lambda:mat('rot',(.62,.012,.012),0,.42);SCH=lambda:mat('kschwarz',(.015,.015,.016),0,.42)
def xt60(par):
    g=mat('xtg',(.85,.55,.02),0,.4);box(0,0,0,.82,1.6,1.6,g,par,.12)
    for s in(-.36,.36):zyl(0,s,1.45,.21,.42,mat('gold',(.85,.6,.25),1,.3),par,.05,32)
def stift(par,x,y,z,m,nei): # Schweissstift mit Kupferspitze
    e=leer(x,y,z,nei);e.parent=par;zyl(0,0,.0,.05,.5,mat('cu',(.85,.42,.22),1,.25),e,.01,24);zyl(0,0,.45,.15,1.6,mat('cu',(0,0,0)),e,.05,32);zyl(0,0,1.9,.42,5.2,m,e,.15,48)
    for i in range(9):zyl(0,0,2.5+i*.32,.45,.12,m,e,.04,48)
    zyl(0,0,7.1,.3,.6,SCH(),e,.1);kabel([(0,0,7.5),(0,0,9.5),(3,4,13)],.24,m,e);return e
def szene(cam,ziel,brenn,w,h,sam=72,boden=True,fst=0,hell=1,name='x.png'):
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=sam;sc.cycles.use_denoising=True;sc.cycles.max_bounces=7;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.film_transparent=not boden;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast' if True else 'None'
    try:sc.view_settings.look='AgX - Medium High Contrast'
    except Exception:pass
    if boden:
        bpy.ops.mesh.primitive_plane_add(size=100,location=(10,34,0));add(bpy.context.object,mat('matte',(.1,.1,.1),0,.6,tex='matte.png',bump=.15,bs=40),None,False)
    c=bpy.data.cameras.new('c');c.lens=brenn;c.clip_end=500;o=bpy.data.objects.new('c',c);o.location=cam;o.rotation_euler=(Vector(ziel)-Vector(cam)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);sc.camera=o
    if fst:c.dof.use_dof=True;c.dof.focus_distance=(Vector(ziel)-Vector(cam)).length;c.dof.aperture_fstop=fst
    wo=bpy.data.worlds.new('w');sc.world=wo;wo.use_nodes=True;n=next(x for x in wo.node_tree.nodes if x.type=='BACKGROUND');n.inputs[0].default_value=(.55,.62,.7,1);n.inputs[1].default_value=.35*hell
    for pos,gr,en,co in(((-14,-10,34),14,9000,(1,.95,.88)),((34,16,28),10,5200,(.85,.92,1)),((10,34,16),16,3800,(1,1,1))):
        l=bpy.data.lights.new('l','AREA');l.size=gr;l.energy=en*hell;l.color=co;q=bpy.data.objects.new('l',l);q.location=pos;q.rotation_euler=(Vector(ziel)-Vector(pos)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(q)
    sc.render.filepath=D+name;bpy.ops.render.render(write_still=True)
