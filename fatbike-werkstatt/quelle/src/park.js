// Bikepark: Muenzen sammeln auf Zeit, mit Huegeln, Spruengen und Salto
import {THREE,V,Kit,toy,matt,clamp,lerp,sst,angLerp} from './lib.js';
import * as F from './figuren.js';
import * as D from './dinge.js';
import {reite} from './laden.js';
const PX=0,PZ=130,RX=17.5,RZ=16.5,DAUER=45;
const BAHN=new THREE.CatmullRomCurve3([[-12,8],[-13.5,-2],[-9,-11],[0,-13],[4.5,-7.5],[9.5,-11.5],[14,-5],[12.5,6],[5.5,5],[1.5,10],[-5,13]].map(([x,z])=>V(x,0,z)),true,'centripetal');
const PKT=BAHN.getSpacedPoints(260);
const H=[];const huegel=(x,z,a,h,lu,lt,w)=>H.push({x,z,c:Math.cos(a),s:Math.sin(a),h,lu,lt,w,l:lu*2+lt});
for(const[t,h]of[[.045,1.0],[.17,1.25],[.3,1.0],[.345,1.0],[.5,1.3],[.63,1.0],[.76,1.25],[.9,1.05]]){const p=BAHN.getPointAt(t),q=BAHN.getTangentAt(t);huegel(p.x,p.z,Math.atan2(q.z,q.x),h,2.5,.5,3.4);}
huegel(-3.5,-1.5,.12,2.0,3.3,.7,4.6);huegel(4.2,-.6,.12,1.5,2.9,.6,4.2);
export function hoehe(x,z){let m=0;for(const k of H){const dx=x-k.x,dz=z-k.z,u=Math.abs(dx*k.c+dz*k.s),v=Math.abs(-dx*k.s+dz*k.c);if(u>k.l/2||v>k.w/2+.6)continue;m=Math.max(m,k.h*clamp((k.l/2-u)/k.lu,0,1)*sst(k.w/2+.6,k.w/2-.1,v));}return m;}
export function park(C){
  const {scene,G,klang,funken,konfetti}=C,pk={an:false,t:0,n:0,vor:0,pfad:PKT};let bau=null,rad=null;const coins=[];let im,gm;const mm=new THREE.Matrix4(),qu=new THREE.Quaternion(),eu=new THREE.Euler(),sc=V(1,1,1),po=V(0,0,0);
  function bauen(){const g=bau=new THREE.Group();g.position.set(PX,0,PZ);scene.add(g);
    const n=100,gr=new THREE.PlaneGeometry(42,42,n,n).rotateX(-Math.PI/2),p=gr.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=Math.max(Math.abs(x),Math.abs(z));p.setY(i,hoehe(x,z)-(e>20.3?.25:0));}gr.computeVertexNormals();
    // Bodenbild: Wiese, Piste mit hellem Rand, Huegel mit Pfeilen, Ziellinie
    const S=1536,f=S/42,bild=C.leinwand(S,S,x=>{for(let i=0;i<20;i++)for(let j=0;j<20;j++){x.fillStyle=(i+j)%2?'#84c95a':'#8fd163';x.fillRect(i*S/20,j*S/20,S/20+1,S/20+1);}
      const bahn=(w,c,d)=>{x.beginPath();PKT.forEach((q,i)=>{const X=(q.x+21)*f,Y=(q.z+21)*f;i?x.lineTo(X,Y):x.moveTo(X,Y);});x.closePath();x.lineJoin='round';x.lineWidth=w*f;x.strokeStyle=c;x.setLineDash(d||[]);x.stroke();x.setLineDash([]);};
      const berge=(r,c)=>{for(const k of H){x.save();x.translate((k.x+21)*f,(k.z+21)*f);x.rotate(Math.atan2(k.s,k.c));x.fillStyle=c;x.beginPath();x.roundRect((-k.l/2-r)*f,(-k.w/2-.3-r)*f,(k.l+2*r)*f,(k.w+.6+2*r)*f,.5*f);x.fill();x.restore();}};
      bahn(4.5,'#f3dcae');berge(.35,'#f3dcae');bahn(3.7,'#cf9660');berge(0,'#c4874f');bahn(.5,'#bf8450',[1.1*f,.7*f]);
      for(const k of H){x.save();x.translate((k.x+21)*f,(k.z+21)*f);x.rotate(Math.atan2(k.s,k.c));x.strokeStyle='#ffe7b8';x.lineWidth=.22*f;x.lineCap=x.lineJoin='round';for(const g of[-1,1])for(const o of[.9,1.6]){const X=g*(k.l/2-o)*f;x.beginPath();x.moveTo(X,-.55*f);x.lineTo(X-g*.45*f,0);x.lineTo(X,.55*f);x.stroke();}x.restore();}
      const s=BAHN.getPointAt(0),q=BAHN.getTangentAt(0);x.save();x.translate((s.x+21)*f,(s.z+21)*f);x.rotate(Math.atan2(q.z,q.x));for(let i=0;i<2;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#3a3f58':'#ffffff';x.fillRect((i-1)*.46*f,(j-4)*.46*f,.46*f+1,.46*f+1);}x.restore();});bild.anisotropy=8;
    const bo=new THREE.Mesh(gr,new THREE.MeshStandardMaterial({map:bild,roughness:.95}));bo.receiveShadow=bo.castShadow=true;g.add(bo);
    const au=new THREE.Mesh(new THREE.PlaneGeometry(140,96).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#8fd661',roughness:.95}));au.position.y=-.2;au.receiveShadow=true;g.add(au);
    const k=new Kit();const baum=(x,z,s,f)=>{k.cyl(.16*s,.22*s,1.5*s,'#9a6a45',x,.6*s,z);k.sph(1*s,f,x,2.1*s,z,.95);k.sph(.7*s,f,x+.6*s,1.7*s,z+.3*s,.9);k.sph(.66*s,f,x-.6*s,1.75*s,z+.25*s,.9);};
    for(let i=0;i<30;i++){const a=i/30*Math.PI*2,r=23+(i*7%5)*1.3;baum(Math.cos(a)*r*1.02,Math.sin(a)*r*.98,1.1+(i%4)*.16,['#4cbf5c','#37ac54','#68cb55'][i%3]);}
    for(const[x,z]of[[-4.5,5.5],[9,-.2],[-8.5,3.5],[0,-8.5]])baum(x,z,.95,'#4cbf5c');
    const r=D.ware('reifen').geometry;for(let i=0;i<22;i++){const a=i/22*Math.PI*2,x=Math.cos(a)*(RX+1.4),z=Math.sin(a)*(RZ+1.6);for(let j=0;j<2;j++)k.add(r,i%2?null:null,x,j*.27,z);}
    for(let i=0;i<22;i++){const a=(i+.5)/22*Math.PI*2;k.box(1.5,.55,.5,i%2?'#ff4b2e':'#ffffff',Math.cos(a)*(RX+1.4),0,Math.sin(a)*(RZ+1.6),.1,-a+Math.PI/2);}
    // Startbogen
    const s=BAHN.getPointAt(0),q=BAHN.getTangentAt(0),w=Math.atan2(q.z,q.x);for(const o of[-2.3,2.3])k.box(.34,2.9,.34,'#ffffff',s.x-Math.sin(w)*o,0,s.z+Math.cos(w)*o,.08);k.box(.4,.75,5.1,'#7c3cf2',s.x,2.8,s.z,.1,-w);
    g.add(k.mesh());
    const b=C.leinwand(1024,150,(x,W,Y)=>{x.fillStyle='#7c3cf2';x.fillRect(0,0,W,Y);x.fillStyle='#fff';x.font='800 112px '+C.FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('BIKEPARK',W/2,Y/2+8);});
    for(const o of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.66),new THREE.MeshStandardMaterial({map:b,roughness:.6}));m.position.set(s.x+Math.cos(w)*.22*o,3.18,s.z+Math.sin(w)*.22*o);m.rotation.y=-w+Math.PI/2*o;g.add(m);}
    // Muenzen entlang der Bahn und ueber den Huegeln, Diamanten in der Mitte
    const m=(x,z,t=0,y=0)=>coins.push({x,z,y:hoehe(x,z)+.8+y,t,aus:0,w:coins.length*.4});const N=52;for(let i=1;i<N;i++){const e=BAHN.getPointAt(i/N);const h=hoehe(e.x,e.z);m(e.x,e.z,0,h>.55?.75:0);}
    for(const[x,z]of[[-9.8,-2.2],[-8.3,-2.05],[7.6,-.1],[9.6,.2]])m(x,z);for(const[x,z,y]of[[-3.3,-1.5,1.3],[.4,-1.1,1.1],[4.4,-.6,1.0],[-6.3,8.5,0],[9.2,2.2,0]])m(x,z,1,y);
    im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.34,.34,.09,20).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:'#ffc21f',roughness:.3,metalness:.15,emissive:'#ff9d00',emissiveIntensity:.25}),coins.length);gm=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.42,0),new THREE.MeshStandardMaterial({color:'#39c8ff',roughness:.15,emissive:'#1f8cff',emissiveIntensity:.35,flatShading:true}),8);for(const i of[im,gm]){i.castShadow=true;i.frustumCulled=false;g.add(i);}
    pk.fans=[[-15.6,11.6,2.3],[-14.4,12.6,2.4],[16,9.5,-2.3],[3.2,-15.6,.1],[-1.5,-16,.1]].map(([x,z,r])=>{const f=F.kunde();f.position.set(x,0,z);f.rotation.y=r;f.play('Cheer',0);g.add(f);return f;});}
  pk.wert=()=>10+5*C.FB().an.length+10*C.LA().an.length+20*C.LA().pod.length;
  pk.start=()=>{if(pk.an||pk.geht)return;pk.geht=true;C.blende(()=>{if(!bau)bauen();bau.visible=true;const sp=C.sp();pk.alt=sp.position.clone();const s=BAHN.getPointAt(.985),q=BAHN.getTangentAt(.985);sp.position.set(PX+s.x,0,PZ+s.z);sp.rotation.order='YXZ';sp.rotation.set(0,Math.atan2(q.x,q.z),0);
      pk.rad=C.rad();pk.px=s.x;pk.pz=s.z;pk.v=V(0,0,0);pk.y=0;pk.vy=0;pk.gh=0;pk.luft=0;pk.flip=0;pk.n=0;pk.t=DAUER;pk.vor=2.4;pk.boost=0;for(const c of coins)c.aus=0;sp.halter.visible=false;pk.an=true;C.camSetz(sp.position);C.parkUi(pk);klang.glocke();});};
  function ende(){pk.an=false;const n=pk.n,wert=n*pk.wert(),rek=n>(G.rek||0);if(rek)G.rek=n;G.park+=n;G.parkZeit=Date.now();C.blende(()=>{const sp=C.sp();sp.position.copy(pk.alt);sp.position.y=0;sp.rotation.set(0,C.YAW,0);sp.mesh.position.set(0,0,0);sp.pose=null;sp.halter.visible=true;pk.rad.visible=false;pk.rad.rotation.set(0,0,0);bau.visible=false;pk.geht=false;C.camSetz(sp.position);C.parkUi(null);C.parkFertig(n,wert,rek);});}
  pk.tick=(dt,x,z)=>{const sp=C.sp(),v=pk.v;sp.laeuft=false;if(pk.vor>0){pk.vor-=dt;x=z=0;if(pk.vor<=0)klang.spiel('fanfare',.7);}else if((pk.t-=dt)<=0){ende();return;}
    pk.boost=Math.max(0,pk.boost-dt);const boden=pk.y<=pk.gh+.02,T=9.0*(pk.boost?1.35:1),f=1-Math.exp(-dt*(boden?3.6:.7));v.x=lerp(v.x,x*T,f);v.z=lerp(v.z,z*T,f);const tempo=Math.hypot(v.x,v.z);
    const X0=pk.px,Z0=pk.pz;let nx=clamp(X0+v.x*dt,-RX,RX),nz=clamp(Z0+v.z*dt,-RZ,RZ);if(nx!==X0+v.x*dt)v.x*=.3;if(nz!==Z0+v.z*dt)v.z*=.3;
    pk.vy-=17*dt;pk.y+=pk.vy*dt;const gh=hoehe(nx,nz);if(pk.y<=gh){if(pk.luft>.32){funken(PX+nx,gh+.1,PZ+nz,10,'#e8c79a',2.2,5,.11,.5);klang.spiel('klack',.9,.8);if(pk.salto){pk.n+=5;C.zahl('Salto! +5',PX+nx,gh+2.8,PZ+nz,'#ff3b8a');klang.fertig();}else if(pk.luft>.5){pk.n+=2;C.zahl('Sprung! +2',PX+nx,gh+2.8,PZ+nz,'#1f73f5');}}pk.y=gh;pk.vy=clamp((gh-pk.gh)/dt,-9,7.5);pk.luft=0;pk.salto=false;pk.flip=0;}
    else{if(pk.luft===0&&pk.vy>4.3){pk.salto=true;pk.sd=pk.vy/17*2+.12;}pk.luft+=dt;if(pk.salto)pk.flip=sst(0,1,pk.luft/pk.sd)*Math.PI*2;}
    pk.gh=gh;const w=tempo>.6?Math.atan2(v.x,v.z):sp.rotation.y;sp.rotation.y=angLerp(sp.rotation.y,w,1-Math.exp(-dt*9));const steig=Math.atan2(pk.vy,Math.max(tempo,2.5))*(pk.luft?.5:1);pk.neig=lerp(pk.neig||0,steig,1-Math.exp(-dt*12));const a=pk.neig+pk.flip,cs=.85*(1-Math.cos(a)),sn=.85*Math.sin(a);
    pk.px=nx;pk.pz=nz;const dr=sp.rotation.y;sp.position.set(PX+nx+Math.sin(dr)*sn,pk.y+cs,PZ+nz+Math.cos(dr)*sn);sp.rotation.x=-a;reite(sp,pk.rad,dt,tempo);pk.rad.rotation.set(0,dr-Math.PI/2,a);sp.update(dt);
    if(boden&&tempo>6&&(pk.st=(pk.st||0)-dt)<=0){pk.st=.07;funken(PX+nx-Math.sin(dr)*.7,pk.y+.15,PZ+nz-Math.cos(dr)*.7,1,'#e8c79a',.8,-.2,.1,.45);}
    let ci=0,gi=0;coins.forEach(c=>{c.aus=Math.max(0,c.aus-dt);if(!c.aus&&pk.vor<=0&&Math.hypot(c.x-nx,c.z-nz)<1.05&&Math.abs(c.y-pk.y-.75)<1.25){c.aus=c.t?20:11;const q=c.t?5:1;pk.n+=q;klang.geld();funken(PX+c.x,c.y,PZ+c.z,c.t?14:5,c.t?'#7fdcff':'#ffe07a',2.2,5,.07,.45);if(c.t){C.zahl('+5',PX+c.x,c.y+1,PZ+c.z,'#1f9dff');C.vib(15);}}
      const s=c.aus?clamp(1-c.aus/.5+.0,0,1)*(c.aus<.5?1:0):1;eu.set(0,G.zeit*2.6+c.w,0);mm.compose(po.set(c.x,c.y+Math.sin(G.zeit*3+c.w)*.08,c.z),qu.setFromEuler(eu),sc.set(s,s,s));if(c.t)gm.setMatrixAt(gi++,mm);else im.setMatrixAt(ci++,mm);});im.count=ci;gm.count=gi;im.instanceMatrix.needsUpdate=gm.instanceMatrix.needsUpdate=true;
    for(const q of pk.fans)q.update(dt);C.parkUi(pk);};
  return pk;}
