"""Fertige 3D-Bilder zuschneiden und als WebP in den Ordner quelle/bilder legen.
Im Ordner mit den berechneten PNG-Dateien starten: python3 .../quelle/3d/packen.py"""
from PIL import Image, ImageFilter
import numpy as np, json, os, glob, sys
W=''; Z=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','bilder',''); os.makedirs(Z,exist_ok=True)
def sp(i,n,q=84): i.save(Z+n+'.webp',quality=q,method=6)
def kasten(i,g=10): return i.getchannel('A').point(lambda v:255 if v>g else 0).getbbox()
def zuschnitt(q,n,h=None,g=86):
    i=Image.open(W+q).convert('RGBA'); i=i.crop(kasten(i)); 
    if h and i.height>h: i=i.resize((round(i.width*h/i.height),h),Image.LANCZOS)
    sp(i,n,g)
# Gloria: alle Haltungen mit demselben Ausschnitt
P={'frage':('frage_zu','frage_auf'),'frech':('frech_zu','frech_auf'),'denkt':('denkt_zu',None),'jubel':(None,None),'schreck':(None,None),'reich':(None,None)}
bilder={p:Image.open(W+f's_gloria_{p}.png').convert('RGBA') for p in P}
k=[kasten(i) for i in bilder.values()]; K=(min(a[0] for a in k)-2,min(a[1] for a in k)-2,max(a[2] for a in k)+2,max(a[3] for a in k)+2); B,H=K[2]-K[0],K[3]-K[1]
D={'verhaeltnis':f'{B}/{H}','verhaeltnisZahl':round(B/H,4),'haltung':{}}
for p,(zu,auf) in P.items():
    b=bilder[p].crop(K); sp(b,'gloria_'+p,84); D['haltung'][p]={}
    for art,n in (('zu',zu),('auf',auf)):
        if not n: continue
        v=Image.open(W+f's_gloria_{n}.png').convert('RGBA').crop(K); a,c=np.asarray(b,np.int16),np.asarray(v,np.int16); d=(np.abs(a-c)[...,:3].max(2)*(np.maximum(a[...,3],c[...,3])/255))
        # nur die Augen bzw. den Schnabel ausschneiden: größte Unterschiede im passenden Bereich
        m=np.asarray(Image.fromarray(np.clip(d,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4)))>14
        fx=(305,665) if art=='zu' else (335,625); fy=(262,512) if art=='zu' else (360,730); maske=np.zeros_like(m); maske[fy[0]-K[1]:fy[1]-K[1],fx[0]-K[0]:fx[1]-K[0]]=True; m&=maske
        ys,xs=np.where(m); y0,y1=np.percentile(ys,.2),np.percentile(ys,99.8); x0,x1=np.percentile(xs,.2),np.percentile(xs,99.8); r=16; box=[max(0,int(x0)-r),max(0,int(y0)-r),min(B,int(x1)+r),min(H,int(y1)+r)]
        t=v.crop(box); bb,hh=t.size; f=np.ones((hh,bb),np.float32); g=10
        for i in range(g): w=(i+1)/(g+1); f[i]=np.minimum(f[i],w); f[-1-i]=np.minimum(f[-1-i],w); f[:,i]=np.minimum(f[:,i],w); f[:,-1-i]=np.minimum(f[:,-1-i],w)
        al=np.asarray(t.getchannel('A'),np.float32)*f; t.putalpha(Image.fromarray(al.astype(np.uint8))); sp(t,f'gloria_{p}_{art}',86)
        D['haltung'][p][art]=[round(100*box[0]/B,3),round(100*box[1]/H,3),round(100*bb/B,3),round(100*hh/H,3)]
hut=np.asarray(bilder['frage'].crop(K)); ys,xs=np.where((hut[...,3]>200)&(hut[...,0]>150)&(hut[...,1]<90)&(hut[...,2]<170)); o=ys.min(); D['hut']=[round(float(xs[ys<o+30].mean()/B),3),round(float(o/H),3)]
json.dump(D,open(Z+'gloria.json','w')); print('Gloria',B,H,D)
json.dump(json.load(open(W+'stufen.json')),open(Z+'stufen.json','w'),separators=(',',':'))
zuschnitt('logo.png','logo',None,88)
for a in ('fuchs','frosch','pinguin','loewe','schwein','hase'): zuschnitt(f's_{a}.png',a,300)
for a in 'ABCD': zuschnitt(f'm_{a}.png','m_'+a,132)
for a in ('halb','publikum','telefon','herz','uhr','zurueck','wahl','tausch','doppelt','sprung','falle'): zuschnitt(f'j_{a}.png',a,220)
for i in range(5): zuschnitt(f'd_{i}.png',f'muenze{i}',110)
for i in range(6): j=Image.open(W+f'schatz_{i}.png').convert('RGBA'); sp(j.crop((0,30,960,700)),f'schatz_{i}',82)
for t in ('theater','winter','dschungel','weltraum'):
    for w,q in (('start',80),('spiel',78)): sp(Image.open(W+f'{w}_{t}_g.png').convert('RGB'),f'{w}_{t}',q)
    i=Image.open(W+f'start_{t}_zu.png').convert('RGBA'); f=np.ones((i.height,i.width),np.float32); g=12 # Rand weich ausblenden
    for j in range(g): w=(j+1)/(g+1); f[j]=np.minimum(f[j],w); f[-1-j]=np.minimum(f[-1-j],w); f[:,j]=np.minimum(f[:,j],w); f[:,-1-j]=np.minimum(f[:,-1-j],w)
    i.putalpha(Image.fromarray((f*255).astype(np.uint8))); sp(i,f'start_{t}_zu',82)
print(sum(os.path.getsize(f) for f in glob.glob(Z+'*.webp'))//1024,'KB gesamt')
