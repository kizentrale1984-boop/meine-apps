from teile import *
import spr_lib as L
from PIL import Image,ImageDraw,ImageFont
import glob
P_=2.2
F=next(f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'DejaVuSans-Bold.ttf' in f)
def fertig_pack(S,Q):
    v={10:'36',13:'48',14:'52'}[S]
    im=Image.new('RGB',(1000,420),(238,236,226));d=ImageDraw.Draw(im);f=lambda s:ImageFont.truetype(F,s)
    d.rectangle((0,0,1000,96),fill=(20,28,34));d.text((36,18),'LITHIUM-IONEN-AKKU',font=f(52),fill=(255,210,63));d.text((36,120),f'{S}S{Q}P   {v} V',font=f(118),fill=(20,28,34));d.text((36,285),f'Laden nur mit {S*4.2:.1f} V'.replace('.',','),font=f(50),fill=(180,30,24));d.text((36,350),'Nicht öffnen. Nicht ins Feuer werfen.',font=f(32),fill=(60,60,60));im.save(D+f'etikett{S}{Q}.png')
    neu();e=leer();m=mat('pvc',(.015,.13,.42),0,.2,.7,bump=.5,bs=.9)
    # Umriss mit den Rundungen der Zellen
    r=1.16;pts=[]
    def bogen(cx,cy,a0,a1,n=10):
        for i in range(n+1):
            a=math.radians(a0+(a1-a0)*i/n);pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    k=34
    for i in range(S):bogen(i*P_,0,180 if i==0 else 270-k,360 if i==S-1 else 270+k)
    for j in range(1,Q):bogen((S-1)*P_,j*P_,0 if j==Q-1 else -k,k if j<Q-1 else 90-(90-k if S>1 else 0),6)
    for i in range(S-1,-1,-1):bogen(i*P_,(Q-1)*P_,90-k,180 if i==0 else 90+k)
    for j in range(Q-2,0,-1):bogen(0,j*P_,180-k,180+k,6)
    o=platte(pts,[],0,7.5,m,e,.32);o.data.bevel_resolution=4
    # BMS-Beule und Etikett
    w,l=min(S*P_*.52,14),min(Q*P_*.8,5.4)
    bpy.ops.mesh.primitive_plane_add(size=1,location=((S-1)*P_*.44,(Q-1)*P_/2,7.515));q=bpy.context.object;wi=min(w,l*1000/420);q.scale=(wi,wi*.42,1);add(q,mat('et',(1,1,1),0,.45,.2,tex=f'etikett{S}{Q}.png'),e,False)
    X=(S-1)*P_+1;Y=(Q-1)*P_/2
    kabel([(X-.5,Y-.35,6.2),(X+1.2,Y-.4,6),(X+2.2,Y-1.2,2.2),(X+1.4,Y-4.3,.6),(X+.3,Y-5.9,.8),(X-1.25,Y-6.45,.95)],.24,SCH());kabel([(X-.5,Y+.35,6.2),(X+1.3,Y+.3,6.1),(X+2.8,Y-.8,2.2),(X+2.2,Y-4.8,.6),(X+.9,Y-6.5,.8),(X-.9,Y-7.1,.95)],.24,ROT())
    a=leer(X-1.0,Y-6.75,.95,(0,math.pi/2,math.pi+.5));a.parent=e;xt60(a)
    if S==13 and False:pass
    b,h=S*P_+6,Q*P_
    L.foto(f'f{S}_{Q}',((S-1)*P_/2+.6,Y-1.6,3.2),b*.9+Q*.95+1,b*.36+Q*1.5+9.5,44,k=24)
