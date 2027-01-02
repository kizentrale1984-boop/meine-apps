// Figuren: eigene weiche Koerper auf dem KayKit-Skelett (CC0) mit dessen Animationen
import {THREE,DATA,V,net,smin,smax,sSph,sEll,sCap,sBox,sst,clamp,un,toy} from './lib.js';
const BI={};DATA.bones.forEach((b,i)=>BI[b[0]]=i);
// Ruhelage jedes Knochens (Welt)
const RW=[];DATA.bones.forEach((b,i)=>{const m=new THREE.Matrix4().compose(V(...b[2]),new THREE.Quaternion(...b[3]),V(1,1,1));RW[i]=b[1]>=0?RW[b[1]].clone().multiply(m):m;});
const INV=RW.map(m=>m.clone().invert());
const RQ=RW.map(m=>new THREE.Quaternion().setFromRotationMatrix(m));
const clips={};
for(const[n,tr]of Object.entries(DATA.clips)){clips[n]=new THREE.AnimationClip(n,-1,tr.map(([b,k,t,v])=>k==='q'?new THREE.QuaternionKeyframeTrack(b+'.quaternion',un(t,Float32Array),Float32Array.from(un(v,Int16Array),x=>x/32767)):new THREE.VectorKeyframeTrack(b+'.position',un(t,Float32Array),Float32Array.from(un(v,Int16Array),x=>x/8000))));}
// --- Gewichte
const wTorso=(x,y)=>{const a=sst(.56,.74,y),b=sst(.76,.96,y),ar=sst(.17,.29,Math.abs(x))*sst(.9,1.0,y);const s=x>0?'l':'r';return[['hips',(1-a)*(1-ar)],['spine',a*(1-b)*(1-ar)],['chest',a*b*(1-ar)],['upperarm_'+s,ar]];};
const wArm=x=>{const s=x>0?'l':'r';x=Math.abs(x);const e=sst(.38,.52,x),h=sst(.66,.74,x);return[['upperarm_'+s,1-e],['lowerarm_'+s,e*(1-h)],['hand_'+s,h]];};
const wLeg=(x,y)=>{const s=x>0?'l':'r',a=sst(.58,.44,y),k=sst(.37,.21,y);return[['hips',1-a],['upperleg_'+s,a*(1-k)],['lowerleg_'+s,a*k]];};
const wHead=()=>[['head',1]];
const wShoe=(x,y,z)=>{const s=x>0?'l':'r',t=sst(.1,.2,z);return[['foot_'+s,1-t],['toes_'+s,t]];};
const torso=(x,y,z,o=0)=>{const zz=z*1.18;let d=sCap(x,y,zz,[0,.60,0],[0,1.0,0],.265+o,.215+o);return d;};
const HY=1.66;
const P={ // Teil: [Formel, min, max, Gitter, Gewicht]
  shirt:[(x,y,z)=>{const ax=Math.abs(x);let d=torso(x,y,z);d=smin(d,sCap(ax,y,z,[.13,1.07,0],[.40,1.105,0],.115,.118),.10);d=smax(d,ax-.43,.03);return smax(d,.60-y,.03);},[-.5,.5,-.34],[.5,1.3,.34],.032,wTorso],
  arme:[(x,y,z)=>{const ax=Math.abs(x);let d=sCap(ax,y,z,[.3,1.105,0],[.70,1.105,0],.078,.07);d=smin(d,sEll(ax,y,z,.775,1.10,.01,.105,.085,.095),.05);return smin(d,sCap(ax,y,z,[.74,1.10,.06],[.79,1.10,.115],.034),.03);},[-.92,.96,-.14],[.92,1.24,.18],.027,x=>wArm(x)],
  hose:[(x,y,z)=>{const ax=Math.abs(x);let d=sEll(x,y,z,0,.575,0,.285,.2,.245);d=smin(d,sCap(ax,y,z,[.135,.5,0],[.165,.2,0],.135,.122),.06);return smax(d,.125-y,.03);},[-.36,.06,-.32],[.36,.8,.32],.032,wLeg],
  schuh:[(x,y,z)=>{const ax=Math.abs(x);let d=smin(sCap(ax,y,z,[.17,.1,-.05],[.175,.085,.17],.105,.1),sCap(ax,y,z,[.17,.1,-.02],[.17,.17,-.02],.1),.06);return smax(d,.0-y,.03);},[-.34,-.06,-.22],[.34,.34,.34],.03,wShoe],
  kopf:[(x,y,z)=>{const ax=Math.abs(x);let d=sEll(x,y,z,0,HY,0,.40,.395,.385);d=smin(d,sEll(x,y,z,0,HY-.16,.05,.31,.24,.30),.12);d=smin(d,sSph(ax,y,z,.405,HY-.04,-.01,.075),.04);d=smin(d,sEll(x,y,z,0,HY-.06,.395,.052,.045,.05),.035);return smin(d,sCap(x,y,z,[0,1.1,0],[0,1.35,0],.1),.05);},[-.56,1.0,-.48],[.56,2.14,.54],.036,wHead],
  latz:[(x,y,z)=>{const ax=Math.abs(x);let d=torso(x,y,z,.02);let r=Math.max(ax-.165,y-.98,.5-y,-z+.05);r=smax(r,ax+y-1.09,.04);const st=Math.max(Math.abs(ax-.125)-.035,y-1.24,.9-y);r=Math.min(r,st);const k=sCap(ax,y,z*1.0,[.13,1.07,0],[.40,1.1,0],.135);return smax(Math.min(d,Math.max(k,ax-.18)),r,.02);},[-.3,.42,-.34],[.3,1.34,.36],.024,wTorso],
};
const shell=(x,y,z,o)=>sEll(x,y,z,0,HY+.03,-.02,.415+o,.415+o,.41+o);
const gesicht=(x,y,z,dy=0)=>sEll(x,y,z,0,HY-.13+dy,.43,.36,.33,.42);
const H={
  kurz:(x,y,z)=>{let d=shell(x,y,z,.03);d=smin(d,sEll(x,y,z,.1,HY+.37,.2,.24,.12,.2),.1);d=smax(d,-gesicht(x,y,z),.05);return smax(d,HY-.14-y-(z<0?-z*.5:0),.05);},
  lang:(x,y,z)=>{const ax=Math.abs(x);let d=shell(x,y,z,.045);d=smin(d,sEll(x,y,z,0,HY-.28,-.2,.36,.40,.2),.14);d=smin(d,sCap(ax,y,z,[.36,HY,.06],[.34,HY-.36,.06],.09,.07),.08);d=smax(d,-gesicht(x,y,z),.05);return d;},
  dutt:(x,y,z)=>{let d=shell(x,y,z,.03);d=smax(d,-gesicht(x,y,z),.05);d=smax(d,HY-.2-y-(z<0?-z*.5:0),.05);return smin(d,sSph(x,y,z,0,HY+.47,-.18,.17),.04);},
  zopf:(x,y,z)=>{let d=shell(x,y,z,.03);d=smax(d,-gesicht(x,y,z),.05);d=smax(d,HY-.16-y-(z<0?-z*.5:0),.05);return smin(d,smin(sSph(x,y,z,0,HY+.18,-.5,.13),sCap(x,y,z,[0,HY+.1,-.56],[0,HY-.3,-.52],.12,.05),.08),.04);},
  locken:(x,y,z)=>{let d=shell(x,y,z,.05);const k=7.5;d+=.03*Math.sin(x*k*2)*Math.sin(y*k*2+1)*Math.sin(z*k*2);d=smin(d,sEll(x,y,z,0,HY+.3,0,.38,.26,.36),.1);d=smax(d,-gesicht(x,y,z),.05);return smax(d,HY-.15-y,.05);},
  kappe:(x,y,z)=>{let d=shell(x,y,z,.045);d=smax(d,HY+.15-y+z*.05,.03);const b=smax(sEll(x,y,z,0,HY+.2,.34,.28,.36,.27),Math.abs(y-HY-.2-(z-.4)*.12)-.024,.02);return Math.min(d,Math.min(b,sSph(x,y,z,0,HY+.475,-.02,.04)));},
  kappenhaar:(x,y,z)=>{let d=shell(x,y,z,.018);d=smax(d,-gesicht(x,y,z,.06),.05);return smax(smax(d,y-HY-.14,.02),HY-.16-y-(z<0?-z*.5:0),.05);},
  helm:(x,y,z)=>{let d=sEll(x,y,z,0,HY+.1,-.03,.475,.43,.52);d=smax(d,HY+.13-y+z*.06,.05);for(const g of[-.19,0,.19])d=smax(d,-sBox(x,y,z,g,HY+.58,-.05,.045,.16,.36,.04),.03);return d;},
  krone:(x,y,z)=>{const r=Math.hypot(x,z*1.02),a=Math.atan2(x,z),t=Math.abs(((a/Math.PI/2*6)%1+1)%1-.5)*2;const d=Math.max(Math.abs(r-.33)-.035,HY+.3-y,y-(HY+.44+t*.2));return Math.min(smax(d,d,.01),sSph(x,y,z,Math.sin(Math.round(a/Math.PI*3)*Math.PI/3)*.33,HY+.67,Math.cos(Math.round(a/Math.PI*3)*Math.PI/3)*.33,.045));},
  zipfel:(x,y,z)=>{let d=shell(x,y,z,.05);d=smax(d,HY+.2-y,.03);d=smin(d,sCap(x,y,z,[0,HY+.35,-.05],[.12,HY+.78,-.2],.27,.1),.12);return smin(d,sCap(x,y,z,[.12,HY+.78,-.2],[.36,HY+.66,-.36],.1,.05),.05);},
  zipfelw:(x,y,z)=>{const e=Math.hypot(x/.47,z/.47)*.47-.44,q=Math.hypot(e,y-HY-.2)-.075;return Math.min(q,sSph(x,y,z,.4,HY+.6,-.4,.11));},
  cowboy:(x,y,z)=>{const c=sEll(x,y,z,0,HY+.36,-.02,.36,.33,.38),b=smax(Math.hypot(x/.72,z/.64)*.64-.64,Math.abs(y-HY-.2-x*x*.34)-.026,.02);let d=smin(c,b,.08);d=smax(d,-sEll(x,y,z,0,HY+.78,0,.1,.14,.3),.06);return smax(d,HY+.16-y,.02);},
  zopfU:(x,y,z)=>smin(sSph(x,y,z,0,HY+.02,-.47,.11),sCap(x,y,z,[0,HY-.02,-.53],[0,HY-.38,-.5],.115,.05),.08),
  langU:(x,y,z)=>smax(H.lang(x,y,z),y-HY-.17,.02),
  bart:(x,y,z)=>{let d=smin(sEll(x,y,z,0,HY,0,.42,.41,.405),sEll(x,y,z,0,HY-.17,.06,.335,.27,.325),.12);d=smax(d,y-HY+.12-Math.abs(x)*.25,.04);d=smax(d,-.02-z,.04);return smax(d,-sEll(x,y,z,0,HY-.2,.42,.1,.045,.12),.02);},
};
const HB={cowboy:[[-.84,1.6,-.76],[.84,2.5,.76]],krone:[[-.46,1.86,-.46],[.46,2.5,.46]],zipfel:[[-.6,1.7,-.7],[.6,2.7,.6]],zipfelw:[[-.62,1.7,-.62],[.62,2.5,.62]],helm:[[-.62,1.6,-.7],[.62,2.4,.66]]};
const cache={};
export function teil(n){if(cache[n])return cache[n];const p=P[n]||[H[n],...(HB[n]||[[-.58,1.1,-.76],[.58,2.36,.8]]),.038,wHead];const g=net(p[0],p[1],p[2],p[3]*(n==='cowboy'||n==='zipfelw'?1.15:n==='kappe'?1.1:n==='krone'?.8:n==='bart'?1.35:n==='latz'?1.6:n==='kopf'?1.6:1.85));const q=g.attributes.position,c=q.count,si=new Uint16Array(c*4),sw=new Float32Array(c*4);
  for(let i=0;i<c;i++){let w=p[4](q.getX(i),q.getY(i),q.getZ(i)).filter(a=>a[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4);const s=w.reduce((a,b)=>a+b[1],0);w.forEach((a,k)=>{si[i*4+k]=BI[a[0]];sw[i*4+k]=a[1]/s;});}
  g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));return cache[n]=g;}
function auge(){if(cache._a)return cache._a;const l=[];const e=(r,x,y,z,sx,sy,sz,col)=>{const g=new THREE.SphereGeometry(r,10,7);g.scale(sx,sy,sz);g.translate(x,y,z);l.push([g,col]);};
  for(const s of[-1,1]){e(.052,s*.145,HY+.0,.372,1,1.35,.5,'#2b2430');e(.017,s*.145+.018,HY+.03,.398,1,1,.5,'#ffffff');const b=new THREE.CapsuleGeometry(.016,.075,2,6);b.rotateZ(Math.PI/2+s*.14);b.translate(s*.15,HY+.125,.375);l.push([b,'haar']);}
  for(const s of[-1,1]){const g=new THREE.CircleGeometry(.05,12);g.scale(1.15,.8,1);g.rotateX(-.12);g.rotateY(s*.58);g.translate(s*.222,HY-.1,.352);l.push([g,'wange']);}
  const m=new THREE.TorusGeometry(.075,.014,6,10,Math.PI*.7);m.rotateZ(Math.PI*1.15);m.rotateX(-.25);m.translate(0,HY-.13,.392);l.push([m,'#9c4a3c']);
  return cache._a=l.map(([g,c])=>{g.deleteAttribute('uv');const n=g.attributes.position.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=BI.head;sw[i*4]=1;}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));return[g,c];});}
function bauen(o){const L=[['shirt',o.shirt],['arme',o.aermel||o.haut],['hose',o.hose],['schuh',o.schuh||'#3a3f4d'],['kopf',o.haut]];
  if(o.latz)L.push(['latz',o.latz]);for(const h of o.haarform)L.push([h,(o.tf&&o.tf[h])||(h==='kappe'?o.kappe:o.haar)]);
  const geos=L.map(([n,c])=>[teil(n),c]).concat(auge().map(([g,c])=>[g,c==='haar'?o.haar:c==='wange'?'#'+new THREE.Color(o.haut).lerp(new THREE.Color('#ff5a5a'),.34).getHexString():c]));
  let nv=0,ni=0;geos.forEach(([g])=>{nv+=g.attributes.position.count;ni+=g.index.count;});
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),si=new Uint16Array(nv*4),sw=new Float32Array(nv*4),ix=new Uint32Array(ni);let a=0,b=0;const C=new THREE.Color();
  for(const[g,c]of geos){const n=g.attributes.position.count;pos.set(g.attributes.position.array,a*3);nor.set(g.attributes.normal.array,a*3);si.set(g.attributes.skinIndex.array,a*4);sw.set(g.attributes.skinWeight.array,a*4);C.set(c);for(let i=0;i<n;i++){col[(a+i)*3]=C.r;col[(a+i)*3+1]=C.g;col[(a+i)*3+2]=C.b;}const x=g.index.array;for(let i=0;i<x.length;i++)ix[b+i]=x[i]+a;a+=n;b+=x.length;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setIndex(new THREE.BufferAttribute(ix,1));return g;}
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),v1=V(0,0,0),v2=V(0,0,0);
export class Figur extends THREE.Group{
  constructor(o){super();this.opt=o;const bones=DATA.bones.map(b=>{const k=new THREE.Bone();k.name=b[0];k.position.set(...b[2]);k.quaternion.set(...b[3]);return k;});
    DATA.bones.forEach((b,i)=>{if(b[1]>=0)bones[b[1]].add(bones[i]);});this.b={};bones.forEach(k=>this.b[k.name]=k);
    const m=new THREE.SkinnedMesh(bauen(o),toy);m.add(bones[0]);m.bind(new THREE.Skeleton(bones,INV),new THREE.Matrix4());m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;this.add(m);this.mesh=m;
    this.mixer=new THREE.AnimationMixer(m);this.act={};this.cur=null;this.pose=null;this.pw=0;this.play('Idle',0);this.mixer.update(Math.random()*2);this.ph=0;if(o.gr)this.scale.setScalar(o.gr);}
  setze(o){this.opt=o;this.mesh.geometry.dispose();this.mesh.geometry=bauen(o);}
  play(n,f=.18,sp=1){if(this.cur===n){this.act[n].timeScale=sp;return;}const a=this.act[n]||(this.act[n]=this.mixer.clipAction(clips[n]));a.reset();a.timeScale=sp;a.setEffectiveWeight(1).play();if(this.cur)a.crossFadeFrom(this.act[this.cur],f,false);this.cur=n;}
  parentQ(bone,out){out.identity();let p=bone.parent;const ch=[];while(p&&p.isBone){ch.push(p);p=p.parent;}for(let i=ch.length-1;i>=0;i--)out.multiply(ch[i].quaternion);return out;}
  ziel(name,x,y,z,w=1){const b=this.b[name],r=RQ[BI[name]];v1.set(0,1,0).applyQuaternion(r);v2.set(x,y,z).normalize();q1.setFromUnitVectors(v1,v2).multiply(r);this.parentQ(b,q2).invert();q2.multiply(q1);b.quaternion.slerp(q2,w);}
  updateMatrixWorld(f){if(this.visible||f)super.updateMatrixWorld(f);}
  update(dt){if(!this.visible)return;this.mixer.update(dt);this.pw=clamp(this.pw+(this.pose?dt:-dt)*7,0,1);if(this.pose)this.lp=this.pose;const w=this.pw;if(w<=0)return;
    for(const[s,k]of[['l',1],['r',-1]]){
      if(this.lp==='tragen'){this.ziel('upperarm_'+s,k*.38,-.8,.42,w);this.ziel('lowerarm_'+s,-k*.12,.1,1,w);this.ziel('hand_'+s,-k*.1,.05,1,w);}
      if(this.lp==='schieben'){this.ziel('upperarm_'+s,k*.3-.3,-.45,.7,w);this.ziel('lowerarm_'+s,-.35,.0,1,w);this.ziel('hand_'+s,-.3,0,1,w);}
      if(this.lp==='fahren'){const p=this.ph+(k>0?0:Math.PI);this.ziel('upperarm_'+s,k*.42,-.62,.72,w);this.ziel('lowerarm_'+s,k*.2,-.5,.85,w);this.ziel('hand_'+s,0,-.3,1,w);
        this.ziel('upperleg_'+s,k*.28,-.55+.3*Math.sin(p),.85,w);this.ziel('lowerleg_'+s,k*.05,-1,-.1+.35*Math.cos(p),w);this.ziel('foot_'+s,0,-.35,1,w);this.ziel('toes_'+s,0,-.1,1,w);}
    }}
}
const HAUT=['#f6c9a4','#f2b98e','#d99a6c','#a86b43','#7d4b30','#ffd9bb'],HAAR=['#3a2a22','#5b3a24','#8a5a2f','#d9a548','#c4532e','#2a2530','#9a9aa4'],
 SHIRT=['#ff4444','#ffb52e','#1fbf74','#2b93ff','#9247ff','#ff7fb0','#12c2c2','#ff8742','#f4f4f8'],HOSE=['#3f5f9e','#4a4f63','#7a5a44','#2e7f86','#5b4a8a','#c2a67c'],FR=['kurz','lang','dutt','zopf','locken','kurz'];
const w=(a)=>a[Math.random()*a.length|0];
const pause=[];let gebaut=0;
const neuerKunde=()=>{const f=FR[gebaut%FR.length];gebaut++;return new Figur({haut:w(HAUT),haar:w(HAAR),shirt:w(SHIRT),hose:w(HOSE),haarform:(f==='kurz'||f==='locken')&&Math.random()<.35?[f,'bart']:[f],gr:.94+Math.random()*.1});};
export const kunde=()=>{if(!pause.length)return neuerKunde();const f=pause.splice(Math.random()*pause.length|0,1)[0];f.visible=true;f.rotation.set(0,0,0);f.mesh.position.set(0,0,0);f.pose=null;f.pw=0;f.ph=0;f.lt=f.t=0;if(f.halter){f.halter.clear();f.halter.position.set(0,0,0);}if(f.stapel)f.stapel=[];f.unterwegs=0;f.mixer.stopAllAction();f.cur=null;f.play('Idle',0);return f;};
export const vorrat=n=>{while(pause.length<n)pause.push(neuerKunde());};
export const zurueck=f=>{if(pause.length<24)pause.push(f);else{f.mesh.geometry.dispose();f.mesh.skeleton.dispose();gebaut--;}};
// ---------- Aussehen des Spielers
export const OUTFIT=[
 {n:'Klassisch',p:0,shirt:'#ffffff',hose:'#1f73f5',latz:'#1f73f5',schuh:'#7a4a2c',hut:['kappe'],tf:{kappe:'#ff5a3c'}},
 {n:'Lässig',p:500,shirt:'#ff8a1f',hose:'#3f5f9e',schuh:'#ffffff',hut:[]},
 {n:'Gärtner',p:1000,shirt:'#ffe14a',hose:'#1fa34a',latz:'#1fa34a',hut:['kappe'],tf:{kappe:'#1fa34a'}},
 {n:'Pink Power',p:2500,shirt:'#ffffff',hose:'#ff4f9a',latz:'#ff4f9a',schuh:'#7c3cf2',hut:['kappe'],tf:{kappe:'#ff4f9a'}},
 {n:'Radprofi',p:6000,shirt:'#ffd21a',hose:'#23262f',schuh:'#ff3326',hut:['helm'],tf:{helm:'#ff3326'}},
 {n:'Cowboy',p:12000,shirt:'#d1452b',hose:'#3f5f9e',schuh:'#6b4630',hut:['cowboy'],tf:{cowboy:'#94602f'}},
 {n:'Nikolaus',p:25000,shirt:'#e8262b',hose:'#e8262b',schuh:'#23262f',hut:['zipfel','zipfelw'],tf:{zipfel:'#e8262b',zipfelw:'#ffffff'}},
 {n:'Fatbike-König',p:100000,shirt:'#7c3cf2',hose:'#2b2f3a',latz:'#ffc21f',schuh:'#ffc21f',hut:['krone'],tf:{krone:'#ffc91f'}}];
export const FRISUR=[['kurz','Kurz'],['zopf','Zopf'],['lang','Lang'],['dutt','Dutt'],['locken','Locken']],HAARF=['#5b3a24','#2a2530','#8a5a2f','#d9a548','#c4532e','#9a9aa4'],HAUTF=['#ffd9bb','#f6c19a','#d99a6c','#a86b43','#7d4b30'];
export function aussehen(l){const o=OUTFIT[l.o]||OUTFIT[0],frei=!o.hut.length||o.hut[0]==='krone',h=l.h||'kurz';const form=frei?[h]:h==='lang'?['kappenhaar','langU']:h==='zopf'?['kappenhaar','zopfU']:['kappenhaar'];return{...o,haut:l.ht||HAUTF[1],haar:l.hf||HAARF[0],haarform:[...form,...o.hut],gr:1.06};}
export const spieler=l=>new Figur(aussehen(l||{o:0}));
export const verkauf=i=>new Figur({haut:['#f2b98e','#a86b43','#ffd9bb'][i],haar:['#2a2530','#3a2a22','#d9a548'][i],shirt:'#16b8a0',hose:'#3a3f58',haarform:[['lang'],['kurz'],['kappenhaar','helm']][i],tf:{helm:'#16b8a0'}});
export const mechaniker=()=>new Figur({haut:'#a86b43',haar:'#2a2530',shirt:'#ffcf3f',hose:'#3b4560',latz:'#3b4560',kappe:'#ffcf3f',haarform:['kappenhaar','kappe']});
export const empfang=()=>new Figur({haut:'#ffd9bb',haar:'#c4532e',shirt:'#7c3cf2',aermel:null,hose:'#3a3f58',haarform:['zopf']});
export const lagerist=i=>new Figur({haut:['#f2b98e','#7d4b30'][i%2],haar:['#3a2a22','#2a2530'][i%2],shirt:'#ff6a1f',hose:'#2b3a66',latz:'#ffe14a',kappe:'#ffffff',haarform:['kappenhaar','kappe']});
