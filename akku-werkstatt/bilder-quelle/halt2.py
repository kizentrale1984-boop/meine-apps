from spr_lib import *
import teile as t
from shapely.geometry import box as B,Point,Polygon
from PIL import Image,ImageDraw
for gr,p in(('21700',2.2),('18650',2.0)):
    t.P=p;r=1.075 if gr=='21700' else .945;h=7.0 if gr=='21700' else 6.5
    q=(p+.05)/2;dh=Vector((d.x,d.y)).normalized();qv=Vector((-dh.y,dh.x));f=lambda a,b:tuple(dh*a+qv*b)
    nah=B(-q,-q,q,q).difference(Point(0,0).buffer(r,48)).intersection(Polygon([f(0,-9),f(0,9),f(9,9),f(9,-9)]))
    gs=[nah] if nah.geom_type=='Polygon' else list(nah.geoms)
    neu();e=leer()
    for g in gs:platte(list(g.exterior.coords)[:-1],[],0,.75,SW(),e)
    foto('v'+gr,(0,0,.3),4,4)
    for pol in(1,0):
        neu();random.seed(1);e=leer();zelle(e,0,0,bool(pol),gr);platte(rr(0,0,p+.05,p+.05,.02),[kreis(0,0,r,48)],h-.78,.75,SW(),e)
        x=leer()
        for a in(-1,0,1):
            for b in(-1,0,1):
                if a or b:zelle(x,a*p,b*p,(a%2==0)==bool(pol),gr)
        alle_unsichtbar(x);n=f'o{gr}_{pol}';foto(n,(0,0,h-.4),4,4)
        im=Image.open(D+'roh/'+n+'.png').convert('RGBA');M=Image.new('L',(im.width*4,im.height*4),0);ox,oy=meta[n];pts=[]
        import itertools
        for sx,sy,z in itertools.product((-q,q),(-q,q),(h-.78,h-.0)):
            v=Vector((sx,sy,z));pts.append(((ox+v.dot(re)*K)*4,(oy-v.dot(ob)*K)*4))
        from shapely.geometry import MultiPoint
        ImageDraw.Draw(M).polygon(list(MultiPoint(pts).convex_hull.exterior.coords),fill=255);M=M.resize(im.size,Image.LANCZOS)
        from PIL import ImageChops
        im.putalpha(ImageChops.multiply(im.getchannel('A'),M));im.save(D+'roh/'+n+'.png')
json.dump(meta,open(D+'roh/halt.json','w'))
