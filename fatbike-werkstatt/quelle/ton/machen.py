# erzeugt alle Spielgeraeusche (weich, nichts Metallisches) als eine Tondatei + Zeitliste
import numpy as np,json,subprocess
from scipy.signal import butter,sosfilt
R=44100;rng=np.random.default_rng(7)
T=lambda d:np.arange(int(d*R))/R
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=R,output='sos'),x)
def lp(x,a,o=2):return sosfilt(butter(o,a,'low',fs=R,output='sos'),x)
def rausch(d):return rng.standard_normal(int(d*R))
def holz(f,d=.5,v=1):# Marimba: runder Holzton
    t=T(d);a=np.minimum(t/.003,1);x=np.sin(2*np.pi*f*t)*np.exp(-t*7)+.22*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*26)+.05*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*60)
    k=lp(rausch(d),1400)*np.exp(-t*190)*.5;e=np.minimum((d-t)/.03,1);return v*a*e*(x+k)
def misch(d,l):
    o=np.zeros(int(d*R))
    for s,x in l:
        i=int(s*R);n=min(len(x),len(o)-i);o[i:i+n]+=x[:n]
    return o
def raum(x,g=.16,d=.35):
    n=int(d*R);ir=lp(rng.standard_normal(n)*np.exp(-np.arange(n)/R*14),3800);ir/=np.sqrt((ir**2).sum());m=len(x)+n
    y=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(ir,m),m);o=np.zeros(m);o[:len(x)]=x;return o+g*y
N=lambda m:440*2**((m-69)/12)
S={}
t=T(.13);S['plopp']=np.sin(2*np.pi*np.cumsum(240+620*(t/.13)**.6)/R)*np.exp(-t*26)*np.minimum(t/.004,1)
t=T(.16);S['geld']=misch(.3,[(0,holz(N(84),.28,.8)),(0,bp(rausch(.05),2500,7000)*np.exp(-T(.05)*80)*.12)])
S['zahlen']=misch(.16,[(0,holz(N(76),.16,.7))])
kl=lambda f,v:bp(rausch(.05),f*.7,f*1.4)*np.exp(-T(.05)*130)*v
S['ratsche']=misch(.34,[(i*.052,kl(1500+i*70,1.5)) for i in range(5)]+[(.27,holz(N(55),.07,.5))])
S['glocke']=raum(misch(.7,[(0,holz(N(79),.6,.8)),(.11,holz(N(84),.58,.8))]))
S['fertig']=raum(misch(.9,[(i*.075,holz(N(m),.55,.75)) for i,m in enumerate([72,76,79,84])]))
S['fanfare']=raum(misch(1.6,[(i*.1,holz(N(m),.6,.7)) for i,m in enumerate([67,72,76,79,84])]+[(.5,holz(N(m),1.0,.5)) for m in (72,76,79,84,88)]+[(.5,bp(rausch(.5),1500,8000)*np.exp(-T(.5)*9)*.16)]))
t=T(.55);S['schweissen']=(bp(rausch(.55),1400,6000)*(.25+.75*(lp(np.abs(rausch(.55)),60)>.79))*np.minimum(t/.02,1)*np.minimum((.55-t)/.1,1))*.55
t=T(.7);S['spruehen']=bp(rausch(.7),2200,8500,1)*np.minimum(t/.06,1)*np.minimum((.7-t)/.25,1)*.42
t=T(.4);S['arm']=lp(np.sin(2*np.pi*np.cumsum(150+90*np.sin(np.pi*t/.4))/R)+.4*np.sin(2*np.pi*np.cumsum(300+180*np.sin(np.pi*t/.4))/R),900)*np.sin(np.pi*t/.4)*.5
S['klack']=misch(.16,[(0,holz(N(52),.15,1)),(0,kl(1900,1.1)),(.045,kl(1300,.8))])
S['kasse']=raum(misch(1.0,[(0,kl(1600,1.4)),(.06,holz(N(79),.5,.8)),(.13,holz(N(83),.5,.8)),(.2,holz(N(88),.7,.9)),(.2,bp(rausch(.3),3000,9000)*np.exp(-T(.3)*14)*.1)]))
L={'plopp':.5,'geld':.3,'zahlen':.3,'ratsche':.45,'glocke':.5,'fertig':.6,'fanfare':.75,'schweissen':.22,'spruehen':.2,'arm':.22,'klack':.45,'kasse':.65}
o=[];z={};p=0
for n,x in S.items():
    x=x/np.abs(x).max()*L[n];o+=[x,np.zeros(int(.12*R))];z[n]=[round(p/R,4),round(len(x)/R+.06,4)];p+=len(x)+int(.12*R)
y=np.concatenate(o);open('ton/k.raw','wb').write((y*32000).astype(np.int16).tobytes())
subprocess.run('ffmpeg -v error -y -f s16le -ar 44100 -ac 1 -i ton/k.raw -b:a 96k ton/klang.mp3'.split(),check=True)
json.dump(z,open('src/klangzeiten.json','w'));print(round(p/R,1),'s',z)
