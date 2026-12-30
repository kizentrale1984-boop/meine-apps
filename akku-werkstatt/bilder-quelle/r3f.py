import sys;sys.path.insert(0,'/home/claude/render')
from teile import *
def th(n,f,cam,ziel,br=60,w=360,h=270):neu();e=leer();f(e);szene(cam,ziel,br,w,h,48,boden=False,name='k_'+n+'.png')
def kapton(e):
    m=mat('kap',(.75,.30,.02),0,.18,.6);platte(kreis(0,0,2.6),[kreis(0,0,1.75)],0,1.6,m,e,.03);platte(kreis(0,0,1.75),[kreis(0,0,1.5)],-.02,1.64,mat('pappe',(.45,.33,.2),0,.8),e,.0)
    o=box(3.6,-2.2,.75,3.2,.012,1.5,m,e,0);o.rotation_euler=(0,0,-.05)
th('kapton',kapton,(3,-11,8),(.9,0,.6),58)
def ntc(e):
    zyl(0,0,.1,.22,.75,mat('perle',(.02,.02,.025),0,.2,.5),e,.18,rot=(0,math.pi/2,0))
    kabel([(.3,.07,.45),(1.5,.3,.3),(3.4,-.5,.1),(5,.5,.1),(6.4,.2,.1)],.07,SCH());kabel([(.3,-.07,.45),(1.5,-.1,.35),(3.4,-.9,.1),(5,.2,.1),(6.4,-.1,.1)],.07,SCH())
    box(6.9,.05,0,.7,.5,.35,mat('weiss',(.83,.82,.76),0,.38),e,.04)
th('ntc',ntc,(3.4,-9,6),(3.4,-.1,.1),52)
def buchse(e):
    m=mat('chrom',(.72,.73,.75),1,.2);a=leer(0,0,1.2,(math.pi/2,0,0));a.parent=e
    platte(kreis(0,0,1.0),[kreis(0,0,.68)],.9,.5,m,a,.05);platte(kreis(0,0,.8),[kreis(0,0,.68)],-1.0,2,m,a,.02);zyl(0,0,-1.1,.7,1.2,SCH(),a,.02);zyl(0,0,0,.13,1.1,mat('gold',(.85,.6,.25),1,.3),a,.05,24);platte(kreis(0,0,1.15,6),[kreis(0,0,.8)],.25,.35,m,a,.03)
    kabel([(.3,1.1,1.3),(.5,2.4,1.2),(2,4,.4)],.13,ROT());kabel([(-.3,1.1,1.1),(-.5,2.4,1),(.4,4.3,.3)],.13,SCH())
th('buchse',buchse,(3.5,-7,4),(.3,.4,1.1),56)
def schlauch(e):
    m=mat('pvc',(.02,.16,.50),0,.16,.6,bump=.35,bs=1.2)
    a=platte(rr(0,0,8,.5,.24),[rr(0,0,7.9,.38,.18)],0,9,m,e,.0);a.rotation_euler=(-math.pi/2,0,.2);a.location=(0,0,.3)
th('schlauch',schlauch,(5,-13,13),(0,3.6,0),46)
