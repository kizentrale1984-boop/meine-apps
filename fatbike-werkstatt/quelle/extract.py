# wandelt freie KayKit-Modelle (CC0) in kompakte Daten fuer das Spiel um
import json,struct,glob,base64,os,io
import numpy as np
from PIL import Image
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
    b=open(p,'rb').read()
    if p.endswith('.glb'):
        n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bins=[b[28+n:]]
    else:
        j=json.loads(b); bins=[open(os.path.join(os.path.dirname(p),x['uri']),'rb').read() for x in j['buffers']]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t=CT[a['componentType']]; n=NC[a['type']]
        o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride',0); sz=np.dtype(t).itemsize*n
        buf=bins[v.get('buffer',0)]
        if s and s!=sz: return np.stack([np.frombuffer(buf,t,n,o+k*s) for k in range(a['count'])])
        return np.frombuffer(buf,t,n*a['count'],o).reshape(-1,n)
    return j,acc
def find(n,hint=''): return [f for f in glob.glob('dl/**/'+n,recursive=True) if hint in f][0]
def q2m(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
b64=lambda a: base64.b64encode(a.tobytes()).decode()
out={}
# --- Skelett + Animationen
j,acc=load(find('Rogue.glb'))
par={c:i for i,n in enumerate(j['nodes']) for c in n.get('children',[])}
want='root hips spine chest upperarm.l lowerarm.l wrist.l hand.l upperarm.r lowerarm.r wrist.r hand.r handslot.r head upperleg.l lowerleg.l foot.l toes.l upperleg.r lowerleg.r foot.r toes.r'.split()
idx={n['name']:i for i,n in enumerate(j['nodes'])}
ids=[idx[w] for w in want]
out['bones']=[[w.replace('.','_'),ids.index(par[i]) if par[i] in ids else -1,[round(float(x),5) for x in j['nodes'][i].get('translation',[0,0,0])],[round(float(x),5) for x in j['nodes'][i].get('rotation',[0,0,0,1])]] for w,i in zip(want,ids)]
clips={}
for a in j['animations']:
    if a['name'] not in ('Idle','Walking_A','Running_A','Interact','Use_Item','Cheer','PickUp','1H_Melee_Attack_Chop','Sit_Chair_Idle'): continue
    tr=[]
    for c in a['channels']:
        t=c['target']
        if t['node'] not in ids: continue
        nm=want[ids.index(t['node'])]; path=t['path']
        if path=='scale' or (path=='translation' and nm not in('hips','root')): continue
        s=a['samplers'][c['sampler']]; T=acc(s['input'])[:,0]; V=acc(s['output']).astype(float)
        if s.get('interpolation')=='CUBICSPLINE': V=V[1::3]
        if len(V)>2 and np.abs(V-V[0]).max()<1e-4: T,V=T[:1],V[:1]
        tr.append([nm.replace('.','_'),'q' if path=='rotation' else 'p',b64(T.astype(np.float32)),b64((V*(32767 if path=='rotation' else 8000)).round().astype(np.int16))])
    clips[a['name']]=tr
out['clips']=clips
# --- Gegenstaende: Farbtextur wird zu Eckpunktfarben
props={}
for n in 'car_sedan car_hatchback car_taxi car_stationwagon bush streetlight cactus_medium_A cactus_small_B couch_pillows box_A box_B firehydrant bench lamp_standing building_A_withoutBase building_C_withoutBase building_E_withoutBase building_G_withoutBase'.split():
    p=find(n+'.gltf'); j,acc=load(p); P,N,C,I=[],[],[],[]; off=0
    def walk(i,M,t):
        global off
        o=j['nodes'][i]; m=q2m(o.get('rotation',[0,0,0,1]))@np.diag(o.get('scale',[1,1,1])); tt=t+M@np.array(o.get('translation',[0,0,0])); MM=M@m
        if 'mesh' in o:
            for pr in j['meshes'][o['mesh']]['primitives']:
                at=pr['attributes']; v=acc(at['POSITION'])@MM.T+tt; nn=acc(at['NORMAL'])@np.linalg.inv(MM)
                nn=nn/np.linalg.norm(nn,axis=1,keepdims=True)
                mat=j['materials'][pr['material']]['pbrMetallicRoughness']; ti=j['textures'][mat['baseColorTexture']['index']]['source']
                im=np.array(Image.open(os.path.join(os.path.dirname(p),j['images'][ti]['uri'])).convert('RGB')); h,w=im.shape[:2]
                uv=acc(at['TEXCOORD_0']); c=im[np.clip((uv[:,1]%1*h).astype(int),0,h-1),np.clip((uv[:,0]%1*w).astype(int),0,w-1)]
                P.append(v);N.append(nn);C.append(c);I.append(acc(pr['indices'])[:,0].astype(np.int64)+off); off+=len(v)
        for c in o.get('children',[]): walk(c,MM,tt)
    for r in j['scenes'][0]['nodes']: walk(r,np.eye(3),np.zeros(3))
    P=np.concatenate(P); s=np.abs(P).max()
    props[n]=dict(s=float(s),p=b64((P/s*32767).round().astype(np.int16)),n=b64((np.concatenate(N)*127).round().astype(np.int8)),c=b64(np.concatenate(C).astype(np.uint8)),i=b64(np.concatenate(I).astype(np.uint16)))
    print(n,len(P),P.min(0).round(2),P.max(0).round(2))
out['props']=props
json.dump(out,open('src/data.json','w'),separators=(',',':')); print(os.path.getsize('src/data.json'))
