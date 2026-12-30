from PIL import Image,ImageDraw,ImageFont,ImageFilter
import random,glob
random.seed(4)
F=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True)]
pick=lambda *k:next((f for w in k for f in F if w in f),F[0])
B=pick('DejaVuSans-Bold.ttf','LiberationSans-Bold');M=pick('DejaVuSansMono-Bold','LiberationMono-Bold')
ft=lambda s,f=B:ImageFont.truetype(f,s)
# Zellhuelle, abgewickelt: Umfang 6.63 cm x 7 cm, Text laeuft laengs
def huelle(name,col,l1,l2):
    im=Image.new('RGB',(1326,1400),col);d=ImageDraw.Draw(im)
    for off in(150,813):
        t=Image.new('RGBA',(1200,300),(0,0,0,0));q=ImageDraw.Draw(t)
        q.text((20,20),l1,font=ft(82),fill=(255,255,255,235));q.text((20,130),l2,font=ft(54,M),fill=(255,255,255,215));q.text((20,205),'Li-ion  2N18  D3A7K204  + -',font=ft(40,M),fill=(255,255,255,170))
        t=t.rotate(90,expand=True);im.paste(t,(off,90),t)
    im.save(name)
huelle('h21700.png',(28,120,160),'INR21700','5000mAh 3.6V 18Wh')
huelle('h18650.png',(206,52,96),'INR18650','2500mAh 3.6V 9Wh')
# Platine 13 x 6 cm, 200 px/cm
for flip,N,A in[(0,13,30)]+[(1,n,a) for n in(10,13,14) for a in(20,30)]:
    random.seed(9);W,H=2600,1200;G=(12,74,48);im=Image.new('RGB',(W,H),G);d=ImageDraw.Draw(im);hell=(20,98,64);w=(232,238,232)
    def R(x0,y0,x1,y1,**k):
        if flip:y0,y1=H-y1,H-y0
        d.rectangle((x0,y0,x1,y1),**k)
    fy=lambda y:H-y if flip else y
    def X(x,y,t,f,h):d.text((x,H-y-h*1.25 if flip else y),t,font=f,fill=w)
    R(60,60,1500,470,fill=hell);R(1540,60,W-60,470,fill=(17,90,58))
    for i in range(N):
        x=int(170+i*2314/N)
        for k in range(5):
            y=700+k*26+random.randint(-6,6);x2=x+random.randint(-60,60);d.line((x+k*22-40,fy(1120),x+k*22-40,fy(y),x2+k*20-40,fy(y-60),x2+k*20-40,fy(560)),fill=hell,width=7,joint='curve')
    for _ in range(420):
        x,y=random.randint(30,W-30),fy(random.randint(490,H-30));d.ellipse((x-6,y-6,x+6,y+6),fill=(150,140,95));d.ellipse((x-2,y-2,x+2,y+2),fill=(20,30,25))
    for i in range(N):
        x=int(170+i*2314/N);R(x-72,600,x+72,905,outline=w,width=3);X(x-60,915,f'B{i+1}',ft(34),34);X(x-60,560,f'R{i+21}',ft(24),24)
    for n,x in(('B-',100),('P-',2380),('C-',2130)):X(x+15,390,n,ft(64),64)
    X(70,1000,f'{N}S {({10:36,13:48,14:52})[N]}V {A}A',ft(62),62);X(70,1085,'Li-ion BMS',ft(50),50);X(1570,1110,'V2.1  2026',ft(38),38)
    im.save(f'pcb{N}_{A}.png' if flip else 'pcb.png')

# Matte
im=Image.new('RGB',(2000,2000),(47,56,64));d=ImageDraw.Draw(im)
im=Image.effect_noise((2000,2000),14).convert('L');im=Image.merge('RGB',[im.point(lambda v,b=b:int(b*(0.86+v/900))) for b in(50,60,68)]);d=ImageDraw.Draw(im)
for i in range(0,2001,100):
    c=(84,98,106) if i%500 else (120,134,140);d.line((i,0,i,2000),fill=c,width=2 if i%500 else 4);d.line((0,i,2000,i),fill=c,width=2 if i%500 else 4)
im.save('matte.png')
for n,t in(('r004','R004'),('r101','101')):
    im=Image.new('RGB',(320,160),(18,18,20));ImageDraw.Draw(im).text((40,40),t,font=ft(76),fill=(225,225,225));im.save(n+'.png')
im=Image.new('RGB',(300,300),(20,20,22));q=ImageDraw.Draw(im);q.text((30,60),'N80V120',font=ft(52,M),fill=(170,170,170));q.text((30,140),'K2614',font=ft(52,M),fill=(170,170,170));im.save('fet.png')
