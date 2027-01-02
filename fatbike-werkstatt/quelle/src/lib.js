// Hilfen: weiche Formen (SDF -> Netz), Farben, Zusammenbauen
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import DATA from './data.json';
export { THREE, DATA };
const V=(x,y,z)=>new THREE.Vector3(x,y,z); export { V };
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
export const lerp=(a,b,t)=>a+(b-a)*t;
export const angLerp=(a,b,t)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*t;};
// --- SDF-Bausteine
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
export const smax=(a,b,k)=>-smin(-a,-b,k);
export const sSph=(x,y,z,cx,cy,cz,r)=>Math.hypot(x-cx,y-cy,z-cz)-r;
export const sEll=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const k0=Math.hypot(x/a,y/b,z/c),k1=Math.hypot(x/(a*a),y/(b*b),z/(c*c));return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1;};
export const sCap=(x,y,z,A,B,r,r2=r)=>{const bx=B[0]-A[0],by=B[1]-A[1],bz=B[2]-A[2],px=x-A[0],py=y-A[1],pz=z-A[2];const h=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz||1),0,1);return Math.hypot(px-bx*h,py-by*h,pz-bz*h)-(r+(r2-r)*h);};
export const sBox=(x,y,z,cx,cy,cz,a,b,c,r)=>{const X=Math.abs(x-cx)-a+r,Y=Math.abs(y-cy)-b+r,Z=Math.abs(z-cz)-c+r;return Math.hypot(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(Math.max(X,Y,Z),0)-r;};
// Surface-Nets: macht aus einer Formel ein glattes Netz mit exakten Normalen
export function net(f,mn,mx,h){
  const nx=Math.ceil((mx[0]-mn[0])/h)+1,ny=Math.ceil((mx[1]-mn[1])/h)+1,nz=Math.ceil((mx[2]-mn[2])/h)+1;
  const val=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)val[id(i,j,k)]=f(mn[0]+i*h,mn[1]+j*h,mn[2]+k*h);
  const vi=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[];
  const E=[];for(let a=0;a<8;a++)for(const b of [1,2,4])if(!(a&b))E.push([a,a|b]);
  const c=new Float32Array(8);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let m=0;for(let a=0;a<8;a++){c[a]=val[id(i+(a&1),j+(a>>1&1),k+(a>>2))];if(c[a]<0)m|=1<<a;}
    if(m===0||m===255)continue;
    let x=0,y=0,z=0,n=0;
    for(const[a,b]of E){if((c[a]<0)===(c[b]<0))continue;const t=c[a]/(c[a]-c[b]);x+=lerp(a&1,b&1,t);y+=lerp(a>>1&1,b>>1&1,t);z+=lerp(a>>2,b>>2,t);n++;}
    vi[id(i,j,k)]=pos.length/3;pos.push(mn[0]+(i+x/n)*h,mn[1]+(j+y/n)*h,mn[2]+(k+z/n)*h);
  }
  const q=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c);};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const s=val[id(i,j,k)]<0;
    if(s!==val[id(i+1,j,k)]<0)q(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],s);
    if(s!==val[id(i,j+1,k)]<0)q(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],s);
    if(s!==val[id(i,j,k+1)]<0)q(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],s);
  }
  const nor=new Float32Array(pos.length),e=h*.2;
  for(let p=0;p<pos.length;p+=3){let x=pos[p],y=pos[p+1],z=pos[p+2],gx,gy,gz;
    for(let it=0;it<3;it++){gx=f(x+e,y,z)-f(x-e,y,z);gy=f(x,y+e,z)-f(x,y-e,z);gz=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;if(it<2){const d=clamp(f(x,y,z),-h,h);x-=gx*d;y-=gy*d;z-=gz*d;}}
    pos[p]=x;pos[p+1]=y;pos[p+2]=z;nor[p]=gx;nor[p+1]=gy;nor[p+2]=gz;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(idx);return g;
}
// --- Farbige Teile zu einem Netz verbinden
const cc=new THREE.Color();
export function paint(g,col){cc.set(col);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=cc.r;a[i*3+1]=cc.g;a[i*3+2]=cc.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;}
export class Kit{
  constructor(){this.l=[];}
  add(g,col,x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){g=g.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);
    if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);
    if(col!=null)paint(g,col);
    g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),typeof s==='number'?V(s,s,s):V(...s)));this.l.push(g);return this;}
  box(w,h,d,col,x,y,z,r=.05,ry=0,rx=0,rz=0){return this.add(new RoundedBoxGeometry(w,h,d,r>.08?3:Math.max(w,h,d)<.35?1:2,Math.min(r,w/2.01,h/2.01,d/2.01)),col,x,y+h/2,z,ry,rx,rz);}
  cyl(r1,r2,h,col,x,y,z,rx=0,rz=0,seg=24){return this.add(new THREE.CylinderGeometry(r1,r2,h,Math.max(r1,r2)<.13?Math.min(seg,12):Math.min(seg,20)),col,x,y,z,0,rx,rz);}
  rod(A,B,r,col){const a=V(...A),b=V(...B),d=b.clone().sub(a),g=new THREE.CapsuleGeometry(r,d.length(),r<.05?2:4,r<.05?7:10);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=a.add(b).multiplyScalar(.5);return this.add(g,col,m.x,m.y,m.z);}
  sph(r,col,x,y,z,sy=1,sx=1,sz=1){return this.add(new THREE.SphereGeometry(r,r<.15?12:22,r<.15?8:16),col,x,y,z,0,0,0,[sx,sy,sz]);}
  prop(n,x,y,z,ry=0,s=1){return this.add(prop(n),null,x,y,z,ry,0,0,s);}
  geo(){const g=mergeGeometries(this.l);this.l=[];return g;}
  mesh(mat=toy,shadow=true){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=m.receiveShadow=shadow;return m;}
}
const un=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);};export{un};
const pc={};
export function prop(n){if(pc[n])return pc[n];const d=DATA.props[n],p=un(d.p,Int16Array),no=un(d.n,Int8Array),c=un(d.c,Uint8Array);const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(p,v=>v/32767*d.s),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(no,v=>v/127),3));
  const a=new Float32Array(c.length);for(let i=0;i<c.length;i+=3){cc.setRGB(c[i]/255,c[i+1]/255,c[i+2]/255,THREE.SRGBColorSpace);a[i]=cc.r;a[i+1]=cc.g;a[i+2]=cc.b;}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));g.setIndex(Array.from(un(d.i,Uint16Array)));return pc[n]=g;}
export const toy=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:0,envMapIntensity:.55});
export const matt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,envMapIntensity:.5});
// abgerundete flache Flaeche auf dem Boden
export function rrect(w,d,r){const s=new THREE.Shape(),a=w/2,b=d/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5);return s;}
export function mat2d(w,d,r,t=0){const s=rrect(w,d,r);if(t)s.holes.push(rrect(w-2*t,d-2*t,Math.max(.02,r-t)));const g=new THREE.ShapeGeometry(s,10);g.rotateX(-Math.PI/2);return g;}
