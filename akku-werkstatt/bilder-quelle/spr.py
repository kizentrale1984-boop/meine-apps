# Einzelteile, alle mit derselben Parallel-Kamera. Ergebnis: roh/*.png + meta
import sys,json,time;sys.path.insert(0,'/home/claude/render')
import teile as t
from teile import *
os.makedirs(D+'roh',exist_ok=True)
from spr_lib import *
import spr_lib as t2
teil=sys.argv[1]
def rechnung():print('BASIS',[re[i] for i in range(3)],[ob[i] for i in range(3)],K)
if teil=='zellen':
    rechnung()
    for gr,p in(('21700',2.2),('18650',2.0)):
        t.P=p;h=7.0 if gr=='21700' else 6.5
        for pol in(1,0):
            for r in range(3):
                neu();random.seed(r);e=leer();zelle(e,0,0,bool(pol),gr,dreh=[2.0,2.5,4.2][r] if pol else [1.2,.7,5.0][r]);x=leer()
                for a,b in((-1,0),(1,0),(0,1),(-1,1),(1,1)):zelle(x,a*p,b*p,(a%2==0)==bool(pol),gr)
                alle_unsichtbar(x);foto(f'z{gr}_{pol}{r}',(0,0,h/2),3.2,8.2)
    json.dump(meta,open(D+'roh/zellen.json','w'))
if teil=='metall':
    for gr,p in(('21700',2.2),('18650',2.0)):
        t.P=p;r=1.075 if gr=='21700' else .945
        neu();e=leer();platte(rr(0,0,p+.05,p+.05,.02),[kreis(0,0,r,48)],0,.75,SW(),e,.0);foto(f'h{gr}',(0,0,.3),4,4)
        for P_ in range(2,6):
            for br in(0,1):
                neu();e=leer();streifen(e,0,br,P_,0,False);foto(f'n{gr}_{br}{P_}',(br*p/2,(P_-1)*p/2,0),7.5,(P_*p)*.8+4)
    neu();e=leer()
    for sx in(-.24,.24):
        for sy in(-.2,.2):schweiss(e,sx,sy,.0)
    foto('punkte',(0,0,0),1.4,1.4)
    neu();e=leer()
    for x,m in((-.24,ROT()),(.24,SCH())):stift(e,x,0,0,m,(.02,(.17 if x>0 else -.17),0))
    foto('stifte',(0,0,5),9,11)
    json.dump(meta,open(D+'roh/metall.json','w'))
if teil=='bms':
    for n in(10,13,14):
        for a in(20,30):
            neu();e=leer();bms(e,False,True,n,a);foto(f'b{n}_{a}',(6.5,3,0),16.5,9.5,48)
        neu();e=leer();box(0,0,0,(n+1)*.25+.1,.75,.46,mat('weiss',(.83,.82,.76),0,.38),e,.03)
        for i in range(n+1):box((i-n/2)*.25,.38,.12,.13,.03,.2,mat('dunkel',(.03,.03,.03),0,.7),e,0)
        foto(f's{n}',(0,0,.2),5.5,2.6)
    json.dump(meta,open(D+'roh/bms.json','w'))
if teil=='klein':
    from r3f import *
if teil=='fertig':
    from fertig import fertig_pack
    for S in(10,13,14):
        for Q in range(2,6):fertig_pack(S,Q)
