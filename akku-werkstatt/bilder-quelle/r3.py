import sys;sys.path.insert(0,'/home/claude/render')
from teile import *
def th(n,f,cam,ziel,br=60,w=420,h=320):neu();e=leer();f(e);szene(cam,ziel,br,w,h,48,boden=False,name='k_'+n+'.png')
def lieg(gr):return lambda e:zelle(leer(0,0,1,(math.pi/2,0,math.pi/2)),0,0,True,gr,dreh=2.3)
def ringe(e):
    m=mat('papier',(.30,.42,.40),0,.8,bump=.2,bs=20)
    for k in range(3):platte([(x+k*.25,y+k*.3) for x,y in rr(2.2,2.2,6.4,6.2,.15)],[kreis(i*P+k*.25,j*P+k*.3,.55) for i in range(3) for j in range(3)],k*.05,.03,m)
th('bms',lambda e:bms(e,False),(6.5,-11,14),(6.5,2.8,0),48)
def fuse(e):
    box(0,0,1.2,1.9,.5,1.5,mat('fg',(.02,.42,.10),0,.25,.4),e,.1)
    for s in(-.6,.6):box(s,0,0,.55,.08,1.4,LOT(),e,.02)
    bpy.ops.object.text_add(location=(0,-.26,1.65),rotation=(math.pi/2,0,0));o=bpy.context.object;o.data.body='30';o.data.align_x='CENTER';o.data.size=.9;add(o,mat('w',(.9,.9,.9)),e)
th('fuse',fuse,(2.2,-7,4.2),(0,0,1.35),62)
def xt(e):
    f=leer(0,0,1,(0,math.pi/2,0));f.parent=e;xt60(f);kabel([(0,-.36,.95),(-1.5,-.4,.95),(-4,-1,.5)],.24,SCH());kabel([(0,.36,.95),(-1.5,.4,.95),(-4,1,.5)],.24,ROT())
th('xt60',xt,(3,-7.5,5.5),(-.7,0,.7),52)
