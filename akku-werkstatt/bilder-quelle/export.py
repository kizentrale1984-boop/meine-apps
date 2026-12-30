import json,glob,os
from PIL import Image,ImageEnhance
import numpy as np
A='/home/claude/meine-apps/akku-werkstatt/';Z=A+'teil3/';os.makedirs(Z,exist_ok=True)
for f in glob.glob(Z+'*'):os.remove(f)
meta={}
for f in('zellen','metall','bms','halt'):meta.update(json.load(open(f'roh/{f}.json')))
S={}
def trim(im):
    a=im.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox();return im.crop(a),a
for n,(ox,oy) in meta.items():
    im,b=trim(Image.open(f'roh/{n}.png').convert('RGBA'))
    if n[0] in'hv':im=Image.merge('RGBA',[c.point(lambda v:int(v*.62)) for c in im.split()[:3]]+[im.getchannel('A')])
    im.save(Z+n+'.webp',quality=86,method=6);S[n]=[round(ox-b[0],1),round(oy-b[1],1),im.width,im.height]
for f in glob.glob('roh/f*.png'):
    n=os.path.basename(f)[:-4];im,b=trim(Image.open(f).convert('RGBA'));im.save(Z+n+'.webp',quality=86,method=6);S[n]=[0,0,im.width,im.height,24]
r=np.random.default_rng(3);g=r.normal(0,1,(1000,1000));g=(g+np.roll(g,1,0)+np.roll(g,1,1)+np.roll(g,(1,1),(0,1)))/2
im=np.stack([np.clip(c+g*3.2,0,255) for c in(44,53,60)],-1)
for i in range(0,1000,200):
    c=np.array((70,83,91) if i else (98,112,120));w=2 if i else 3
    im[i:i+w,:]=im[i:i+w,:]*.35+c*.65;im[:,i:i+w]=im[:,i:i+w]*.35+c*.65
Image.fromarray(im.astype('uint8')).save(Z+'matte.webp',quality=80,method=6);S['matte']=[0,0,1000,1000]
for f in glob.glob('k_*.png'):
    n=os.path.basename(f)[:-4]
    if n in('k_21700','k_18650','k_halter','k_bms'):continue
    im,b=trim(Image.open(f).convert('RGBA'));im=ImageEnhance.Brightness(im).enhance(1.12);im.thumbnail((200,130),Image.LANCZOS);im.save(Z+n+'.webp',quality=86)
im=Image.open('s_b.png').convert('RGB');im=im.crop((0,170,im.width,170+int(im.width*.52)));im.thumbnail((900,900),Image.LANCZOS);im.save(Z+'held.webp',quality=80)
js=open(A+'teil3.js',encoding='utf-8').read()
kopf='const SPRITES='+json.dumps(S,separators=(',',':'))+';\n'
import re
js=re.sub(r'const SPRITES=.*;\n','',js);js=js.replace('let BI=null,LADEN=null;',kopf+'let BI=null,LADEN=null;');open(A+'teil3.js','w',encoding='utf-8').write(js)
sw=open(A+'sw.js',encoding='utf-8').read()
sw=re.sub(r'const FILES = \[.*?\];','const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable.png", "icon-180.png", "schrift-titel.woff2", "schrift-text.woff2", "teil3.js"];\n// Bilder der Bauteile für Teil 3\nconst BILDER = ['+', '.join('"teil3/'+os.path.basename(f)+'"' for f in sorted(glob.glob(Z+'*')))+'];',sw,flags=re.S) if 'BILDER = [' not in sw else re.sub(r'const BILDER = \[.*?\];','const BILDER = ['+', '.join('"teil3/'+os.path.basename(f)+'"' for f in sorted(glob.glob(Z+'*')))+'];',sw)
sw=sw.replace('akku-werkstatt-v2','akku-werkstatt-v3').replace('c.addAll(FILES.map','c.addAll([...FILES, ...BILDER].map')
open(A+'sw.js','w',encoding='utf-8').write(sw)
print(len(S),sum(os.path.getsize(f) for f in glob.glob(Z+'*'))//1024,'KB',len(glob.glob(Z+'*')))
