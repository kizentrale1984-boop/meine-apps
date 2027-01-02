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
export function fasenBox(w,h,d,r){const H=[w/2,h/2,d/2],pos=[],nor=[],idx=[],id=(sx,sy,sz,a)=>((sx>0?1:0)+(sy>0?2:0)+(sz>0?4:0))*3+a;
  for(let c=0;c<8;c++){const s=[c&1?1:-1,c&2?1:-1,c&4?1:-1];for(let a=0;a<3;a++){for(let k=0;k<3;k++){pos.push(s[k]*(H[k]-(k===a?0:r)));nor.push(k===a?s[k]:0);}}}
  const P=i=>V(pos[i*3],pos[i*3+1],pos[i*3+2]),tri=(a,b,c)=>{const A=P(a),n=P(b).sub(A).cross(P(c).sub(A)),m=P(a).add(P(b)).add(P(c));n.dot(m)>0?idx.push(a,b,c):idx.push(a,c,b);},quad=(a,b,c,e)=>{tri(a,b,c);tri(a,c,e);};
  const S=[-1,1];for(const s of S){quad(id(s,-1,-1,0),id(s,1,-1,0),id(s,1,1,0),id(s,-1,1,0));quad(id(-1,s,-1,1),id(1,s,-1,1),id(1,s,1,1),id(-1,s,1,1));quad(id(-1,-1,s,2),id(1,-1,s,2),id(1,1,s,2),id(-1,1,s,2));}
  for(const s of S)for(const t of S){quad(id(s,t,-1,0),id(s,t,1,0),id(s,t,1,1),id(s,t,-1,1));quad(id(s,-1,t,0),id(s,1,t,0),id(s,1,t,2),id(s,-1,t,2));quad(id(-1,s,t,1),id(1,s,t,1),id(1,s,t,2),id(-1,s,t,2));}
  for(const x of S)for(const y of S)for(const z of S)tri(id(x,y,z,0),id(x,y,z,1),id(x,y,z,2));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);return g;}
export class Kit{
  constructor(){this.l=[];}
  add(g,col,x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){g=g.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);
    if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);
    if(col!=null)paint(g,col);
    g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),typeof s==='number'?V(s,s,s):V(...s)));this.l.push(g);return this;}
  box(w,h,d,col,x,y,z,r=.05,ry=0,rx=0,rz=0){r=Math.min(r,w/2.01,h/2.01,d/2.01);return this.add(r>.08?new RoundedBoxGeometry(w,h,d,2,r):fasenBox(w,h,d,r),col,x,y+h/2,z,ry,rx,rz);}
  cyl(r1,r2,h,col,x,y,z,rx=0,rz=0,seg=24){return this.add(new THREE.CylinderGeometry(r1,r2,h,Math.max(r1,r2)<.13?Math.min(seg,12):Math.min(seg,20)),col,x,y,z,0,rx,rz);}
  rod(A,B,r,col){const a=V(...A),b=V(...B),d=b.clone().sub(a),g=new THREE.CapsuleGeometry(r,d.length(),r<.05?1:3,r<.05?6:8);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=a.add(b).multiplyScalar(.5);return this.add(g,col,m.x,m.y,m.z);}
  sph(r,col,x,y,z,sy=1,sx=1,sz=1){return this.add(new THREE.SphereGeometry(r,r<.15?10:16,r<.15?7:11),col,x,y,z,0,0,0,[sx,sy,sz]);}
  prop(n,x,y,z,ry=0,s=1){return this.add(prop(n),null,x,y,z,ry,0,0,s);}
  geo(){const g=mergeGeometries(this.l);this.l=[];return g;}
  kacheln(gr=8,mat=toy,schatten=true){const m=new Map(),b=new THREE.Box3(),c=V(0,0,0);for(const g of this.l){b.setFromBufferAttribute(g.attributes.position).getCenter(c);const k=Math.round(c.x/gr)+'|'+Math.round(c.z/gr);m.has(k)?m.get(k).push(g):m.set(k,[g]);}this.l=[];const G=new THREE.Group();
    for(const l of m.values()){const o=new THREE.Mesh(mergeGeometries(l),mat);o.castShadow=schatten;o.receiveShadow=true;o.matrixAutoUpdate=false;G.add(o);}return G;}
  mesh(mat=toy,shadow=true){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=m.receiveShadow=shadow;return m;}
}
const un=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);};export{un};
const pc={};
export function prop(n){if(pc[n])return pc[n];const d=DATA.props[n],p=un(d.p,Int16Array),no=un(d.n,Int8Array),c=un(d.c,Uint8Array);const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(p,v=>v/32767*d.s),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(no,v=>v/127),3));
  const a=new Float32Array(c.length);for(let i=0;i<c.length;i+=3){cc.setRGB(c[i]/255,c[i+1]/255,c[i+2]/255,THREE.SRGBColorSpace);a[i]=cc.r;a[i+1]=cc.g;a[i+2]=cc.b;}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));g.setIndex(Array.from(un(d.i,Uint16Array)));return pc[n]=g;}
// ---------- Licht: ein eigener, sparsamer Farbrechner statt des teuren Standard-Materials.
// Himmelslicht nach Blickrichtung der Flaeche, dunklerer Fuss, heller Rand, weicher Glanz, warmes Innenlicht am Abend.
const C3=c=>({value:new THREE.Color(c)});
export const LICHT={uOben:C3('#fff'),uSeite:C3('#fff'),uUnten:C3('#fff'),uRand:C3('#fff'),uInnen:C3('#000'),uRaum:{value:new THREE.Vector4(-6.2,6.2,-9.2,8)}};
export function stoff(o={},{glanz=0,rand=1,fuss=true,schaerfe=34}={}){const m=new THREE.MeshLambertMaterial(o);m.userData.g=[glanz,rand,fuss,schaerfe];
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,LICHT);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wP=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wP=instanceMatrix*wP;
      #endif
      vW=(modelMatrix*wP).xyz;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform vec3 uOben,uSeite,uUnten,uRand,uInnen;uniform vec4 uRaum;').replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',`
      vec3 nn=normalize(normal);float ny=dot(nn,viewMatrix[1].xyz);
      vec3 amb=mix(uSeite,ny>0.?uOben:uUnten,abs(ny));
      float tief=${fuss?'smoothstep(-.1,.75,vW.y)':'1.'};
      amb*=.70+.30*tief;
      float drin=smoothstep(uRaum.x-.5,uRaum.x+.1,vW.x)*smoothstep(uRaum.y+.5,uRaum.y-.1,vW.x)*smoothstep(uRaum.z-.5,uRaum.z+.1,vW.z)*smoothstep(uRaum.w+1.3,uRaum.w-.3,vW.z);
      amb*=1.-.55*drin*min(1.,uInnen.g*2.);amb+=uInnen*(drin*(.8+.2*ny));
      vec3 outgoingLight=reflectedLight.directDiffuse+diffuseColor.rgb*amb+totalEmissiveRadiance;
      ${rand?`float fr=1.-clamp(dot(nn,geometryViewDir),0.,1.);outgoingLight+=uRand*(fr*fr*fr*(.25+.75*tief)*float(${rand.toFixed(2)}))*(.35+diffuseColor.rgb);`:''}
      #if NUM_DIR_LIGHTS > 0
      ${glanz?`float gl=max(dot(nn,normalize(geometryViewDir+directionalLights[0].direction)),0.);outgoingLight+=reflectedLight.directDiffuse*.0+directionalLights[0].color*(pow(gl,float(${schaerfe.toFixed(1)}))*float(${glanz.toFixed(3)}));`:''}
      #endif`);};
  m.customProgramCacheKey=()=>'stoff'+[glanz,rand,fuss,schaerfe].join();return m;}
export const toy=stoff({vertexColors:true},{glanz:.055});
export const matt=stoff({vertexColors:true},{rand:.5});
export const flaeche=(o={})=>stoff(o,{rand:0,fuss:false});
// Sammelt viele kleine ruhende Flaechen in einem einzigen Netz (ein Zeichenaufruf statt vieler)
export function sammler(mat,ro=0){const l=[],m=new THREE.Mesh(new THREE.BufferGeometry(),mat);let neu=false;m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=ro;m.visible=false;m.matrixAutoUpdate=false;
  return{mesh:m,dazu(g){let an=true;const o={g,get visible(){return an;},set visible(v){if(v!==an){an=v;neu=true;}}};l.push(o);neu=true;return o;},bauen(){if(!neu)return;neu=false;const a=l.filter(o=>o.visible).map(o=>o.g);m.geometry.dispose();m.visible=a.length>0;if(a.length)m.geometry=mergeGeometries(a);}};}
// abgerundete flache Flaeche auf dem Boden
export function rrect(w,d,r){const s=new THREE.Shape(),a=w/2,b=d/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5);return s;}
export function mat2d(w,d,r,t=0){const s=rrect(w,d,r);if(t)s.holes.push(rrect(w-2*t,d-2*t,Math.max(.02,r-t)));const g=new THREE.ShapeGeometry(s,10);g.rotateX(-Math.PI/2);return g;}
