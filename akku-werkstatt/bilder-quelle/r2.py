import sys;sys.path.insert(0,'/home/claude/render')
from teile import *
import time
q=float(sys.argv[1]);nur=sys.argv[2:]
S=int(90*q)+12;t=time.time()
def pack(e,n,p,fehlt=(),oben=True):
    for i in range(n):
        for j in range(p):
            if (i,j) not in fehlt:zelle(e,i*P,j*P,i%2==0,dreh=random.random()*6)
    halter(e,n,p,.0)
    halter(e,n,p,6.22)
if 'a' in nur: # Bestuecken
    neu();random.seed(2);e=leer();f=[(i,j) for i in range(9,13) for j in range(3)][2:]
    for i in range(13):
        for j in range(3):
            if (i,j) not in f:zelle(e,i*P,j*P,i%2==0,dreh=random.random()*6)
    halter(e,13,3,0)
    g=leer(20.2,2.2,8.3,(.10,.16,0));zelle(g,0,0,False,dreh=1.9)
    for k,(x,y,r,s) in enumerate([(6,-5.2,.25,'21700'),(9.5,-7.4,-.15,'21700'),(14.5,-5.3,.1,'21700')]):
        h=leer(x,y,1.05,(math.pi/2,0,math.pi/2+r));zelle(h,0,0,True,s,dreh=[2.4,2.0,2.2][k])
    szene((-10.5,-22.5,29),(12.6,.2,3.0),44,int(1200*q),int(1050*q),S,name='s_a.png');print('a',time.time()-t)
if 'b' in nur: # Schweissen
    neu();random.seed(3);e=leer();pack(e,7,3)
    streifen(e,0,1,3,7.055);streifen(e,2,3,3,7.055,cells=lambda i,j:i==2 or (i==3 and j==0));
    for x,m in((-.24,ROT()),(.24,SCH())):stift(e,3*P+x,1*P-.2,7.07,m,(-.10-.0,.0+(.17 if x>0 else -.17),0))
    szene((-1.2,-7.2,17.5),(6.3,2.4,7.4),50,int(1200*q),int(1050*q),S,fst=3.5 if 0 else 0,name='s_b.png');print('b',time.time()-t)
if 'c' in nur: # BMS anschliessen
    neu();random.seed(5);e=leer();pack(e,13,3)
    for a,b in((0,1),(2,3),(4,5),(6,7),(8,9),(10,11),(12,12)):streifen(e,a,b,3,7.055)
    w=leer(7.2,-12.2,0);bx,by=bms(w,False,flip=True);by=5.45;box(7.2+5.625,-4.55,.05,3.6,.75,.46,mat('weiss',(.83,.82,.76),0,.38),None,.03)
    kn=[(-.4,0)]+[(i*2.2+.0,1) for i in range(13)]
    for i in range(14):
        sx=7.2+bx(i);sy=-4.3;m=silikon(i)
        if i<=8:
            if i==0:end=(-.35,-1.12,.55);zw=[(sx-3.5,-2.3,1.0),(2.2,-1.8,.4)]
            elif i%2:cx=(i-.5)*P;end=(cx,-.45,7.1);zw=[(sx*.5+cx*.5,-2.6,1.5),(cx+.12,-1.6,4.2),(cx+.02,-1.28,6.7)]
            else:cx=(i-.5)*P;end=(cx,-1.1,.5);zw=[(sx*.5+cx*.5,-2.2,1.0),(cx+.4,-1.6,.35)]
            kabel([(sx,sy-.1,.28),(sx,sy+.6,.34+.01*i)]+zw+[end],.075,m)
            if i%2:zyl(end[0],end[1],7.07,.2,.14,LOT(),None,.06,24)
        else:kabel([(sx,sy-.1,.28),(sx+.05,sy+.5,.33),(sx+.7,sy+1.1,.3),(sx+3,sy+1.0-(i-9)*.1,.2),(19.5+(i-9)*.8,-3.6-.5*(i-9),.12),(21.5+(i-9)*.5,-5.0-.7*(i-9),.1)],.075,m)
    kabel([(7.95,-11.35,.35),(7.5,-12.2,.8),(4,-12.6,.35),(-1,-8,.3),(-3.2,-3,.3),(-1.6,-1.0,.5)],.24,mat('blau',(.02,.10,.55),0,.42))
    kabel([(19.3,-11.35,.35),(19.8,-12.8,.8),(23,-14.4,.35),(30,-14.6,.3)],.24,SCH())
    for x in(7.95,19.3):zyl(x,-11.35,.17,.4,.18,LOT(),None,.08,32)
    szene((5.5,-28.5,22.5),(12.6,-4.4,1.6),46,int(1200*q),int(1050*q),S,name='s_c.png');from bpy_extras.object_utils import world_to_camera_view as wc;print('PUNKT',wc(bpy.context.scene,bpy.context.scene.camera,Vector((8.5*P,-.45,7.1))));print('c',time.time()-t)
