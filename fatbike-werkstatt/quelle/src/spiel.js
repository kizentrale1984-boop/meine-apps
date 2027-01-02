// Meine Fatbike-Werkstatt – Spielablauf
import {THREE,V,Kit,toy,matt,stoff,flaeche,sammler,paint,prop,mat2d,clamp,lerp,sst,angLerp,LICHT} from './lib.js';
import * as F from './figuren.js';
import * as D from './dinge.js';
import {Klang} from './klang.js';
import {fabrik,laeufer,LAGERORT,HX0,HX1} from './fabrik.js';
import {laden,reite,absteigen,LADORT,LX0,LTOR} from './laden.js';
import {park} from './park.js';
import {einrichten,BOEDEN,WAENDE,DEKO,START} from './einrichten.js';
const $=s=>document.querySelector(s),FONT='"Baloo 2",sans-serif',SPEICHER='fatbike-werkstatt-1';
const YAW=.56,PITCH=.93;

// Farben etwas satter und kontrastreicher als im Rohbild
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping( vec3 color ) {
  color = NeutralToneMapping( color );
  float l = dot( color, vec3( .2126, .7152, .0722 ) );
  color = max( mix( vec3( l ), color, 1.1 ), 0. );
  return mix( color, color * color * ( 3. - 2. * color ), .16 );
}`);
// ---------- Bild-Aufbau
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
$('#spiel').append(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fd661');
const sonne=new THREE.DirectionalLight('#fff',1);sonne.castShadow=true;sonne.shadow.radius=3.2;sonne.shadow.bias=-.0005;sonne.shadow.normalBias=.03;scene.add(sonne,sonne.target);
const cam=new THREE.PerspectiveCamera(28,1,1,120);let camD=30;const camZ=V(0,0,3);
const camDir=V(Math.sin(YAW)*Math.cos(PITCH),Math.sin(PITCH),Math.cos(YAW)*Math.cos(PITCH));
// ---------- Schaerfe: wird es auf dem Handy zaeh, geht es Stufe fuer Stufe herunter (und spaeter versuchsweise wieder hoch)
const DPR=Math.min(devicePixelRatio||1,2),GUETE=[[1,1],[.85,1],[.72,.75],[.6,.6]];let guete=0,pr=DPR;
// Schattenbild: genau so gross wie der sichtbare Ausschnitt und im Blickwinkel gedreht, dadurch schaerfer und nur halb so gross
const sRicht=V(0,1,0),sR=V(1,0,0),sU=V(0,0,1),sOben=V(-Math.sin(YAW),0,-Math.cos(YAW)),ecken=[],sMass={l:0,r:1,t:1,b:0};
function schattenMass(){let l=1e9,r=-1e9,t=-1e9,b=1e9;sU.crossVectors(sRicht,sR);for(const e of ecken){const x=e.dot(sR),y=e.dot(sU);l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y);}const q=.5;Object.assign(sMass,{l:Math.floor(l/q)*q-q,r:Math.ceil(r/q)*q+q,t:Math.ceil(t/q)*q+q,b:Math.floor(b/q)*q-q});}
function schattenGroesse(){schattenMass();const f=.0125/GUETE[guete][1],m=x=>Math.max(256,Math.min(2048,Math.ceil(x/f/64)*64)),w=m(sMass.r-sMass.l),h=m(sMass.t-sMass.b);if(sonne.shadow.mapSize.x===w&&sonne.shadow.mapSize.y===h)return;sonne.shadow.mapSize.set(w,h);if(sonne.shadow.map){sonne.shadow.map.dispose();sonne.shadow.map=null;}}
function groesse(){const w=innerWidth,h=innerHeight;pr=Math.max(Math.min(DPR,1),DPR*GUETE[guete][0]);renderer.setPixelRatio(pr);renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();const t=2*Math.tan(14*Math.PI/180);camD=Math.max(9.6/(t*cam.aspect),14.5/t);
  cam.position.copy(camDir).multiplyScalar(camD);cam.lookAt(0,.6,0);cam.updateMatrixWorld();ecken.length=0;for(const x of[-1,1])for(const y of[-1,1])for(const H of[0,3.4]){const p=V(x,y,.5).unproject(cam),d=p.sub(cam.position);ecken.push(d.multiplyScalar((H-cam.position.y)/d.y).add(cam.position));}schattenGroesse();}
// Tageszeiten: Tag, goldene Stunde, Abend. Jede Zeile: Sonnenfarbe, Staerke, Richtung, Himmel, Seite, Boden, heller Rand, Innenlicht, Wiesenfarbe
const ZEITEN=[['#fff0d8',2.5,[-7,17,6],'#d6d9e8','#c9c8de','#c9aa94','#a9ccff','#000000','#8fd661'],['#ffc27a',2.1,[-10,13,5],'#b9a9c6','#ad95bd','#a97f72','#ffc98f','#3a2a1a','#a8cf5a'],['#ff9a78',.62,[-9,12,7],'#5a66b8','#4d52a0','#4a3f72','#8f9dff','#dccaa4','#4f8f6a']].map(z=>z.map((v,i)=>i===1?v:i===2?V(...v).normalize():new THREE.Color(v)));
const sF=new THREE.Color();let nacht=0,zeitP=0,zeitS='';
function stimmung(p){p=clamp(p,0,2);const a=ZEITEN[Math.min(1,p|0)],b=ZEITEN[Math.min(1,p|0)+1],t=p-Math.min(1,p|0),m=(z,i,k=1)=>z.copy(a[i]).lerp(b[i],t).multiplyScalar(k);sonne.color.copy(a[0]).lerp(b[0],t);sonne.intensity=lerp(a[1],b[1],t);sRicht.copy(a[2]).lerp(b[2],t).normalize();sR.crossVectors(sOben,sRicht).normalize();m(LICHT.uOben.value,3,.95);m(LICHT.uSeite.value,4,.98);m(LICHT.uUnten.value,5,.9);m(LICHT.uRand.value,6,.62);m(LICHT.uInnen.value,7);scene.background.copy(a[8]).lerp(b[8],t);
  nacht=clamp(p-1,0,1);for(const o of nachtDinge)o.nacht(nacht);if(EW)EW.nacht(nacht);if(ecken.length)schattenMass();}
const nachtDinge=[];let EW=null;
// Ablauf: 190 s Tag, 25 s golden, 25 s Uebergang, 50 s Abend, 20 s zurueck
function zeitWeiter(dt){if(!G.tag){if(zeitS!=='x'){zeitS='x';stimmung(0);}return;}G.uhr=((G.uhr||0)+dt)%320;const u=G.uhr,p=sp&&sp.position.z>90?0:u<190?0:u<215?sst(190,215,u):u<240?1+sst(215,240,u):u<290?2:2-2*sst(290,320,u);const k=p.toFixed(3);if(k!==zeitS){zeitS=k;stimmung(p);}}
stimmung(0);addEventListener('resize',groesse);groesse();

// ---------- kleine Maler (Text/Symbole auf Flaechen)
function leinwand(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.userData={c,x};return t;}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r);}
const ICON={};
function iconMaler(f){const s=new THREE.Scene();const l=new THREE.DirectionalLight('#fff',2.3);l.position.set(2,4,5);s.add(l);const merk=Object.entries(LICHT).filter(e=>e[1].value.isColor).map(([k,u])=>[u,u.value.clone()]);LICHT.uOben.value.set('#dfe2ee');LICHT.uSeite.value.set('#cfd0e0');LICHT.uUnten.value.set('#b9a79c');LICHT.uRand.value.set('#6d86b8');LICHT.uInnen.value.set('#000');
  const c=new THREE.PerspectiveCamera(20,1,.1,50);const rt=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rt.setSize(256,256);rt.toneMapping=THREE.CustomToneMapping;
  const mach=(n,o,rx,ry,gr)=>{const g=new THREE.Group();g.add(o);g.rotation.set(rx,ry,0);s.add(g);c.position.set(0,0,10);c.lookAt(0,0,0);g.scale.setScalar(gr);rt.render(s,c);const k=document.createElement('canvas');k.width=k.height=256;k.getContext('2d').drawImage(rt.domElement,0,0);ICON[n]=k;s.remove(g);};
  f(mach);for(const[u,v]of merk)u.value.copy(v);rt.dispose();rt.forceContextLoss&&rt.forceContextLoss();}
const URLS={},iconUrl=n=>URLS[n]||(URLS[n]=ICON[n].toDataURL());
function symbole(){iconMaler(mach=>{
  const r=D.reifen();mach('reifen',r,.25,-.55,3.5);const a=D.akku();a.position.y=-.1;mach('akku',a,.6,-.5,5.2);
  const g=new THREE.Mesh(D.scheinGeo(),toy);mach('geld',g,.75,-.5,6);for(const[w,gr,rx]of[['rohr',3.4,.7],['lack',7.5,.45],['lenker',4,.9],['motorrad',3.5,1.15],['zellen',5.2,.6],['elektro',5.8,.8],['bremse',6,1.0],['sattel',4.6,.6],['flasche',5.6,.5],['helm',5.6,.5],['schloss',6.2,1.0],['tasche',5.2,.4]]){const o=D.ware(w);o.position.y=-D.wareH(w)/2;const h=new THREE.Group();h.add(o);mach(w,h,rx,-.5,gr);}const b=new D.Rad('#f0372a');b.position.set(0,-.65,0);mach('rad',b,.2,-.35,1.45);
  const mal=(n,f)=>{const k=document.createElement('canvas');k.width=k.height=256;f(k.getContext('2d'));ICON[n]=k;};
  mal('stern',x=>{x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?48:106;x.lineTo(128+Math.cos(a)*q,134+Math.sin(a)*q);}x.closePath();x.lineJoin='round';x.lineWidth=26;x.strokeStyle='#f29a00';x.stroke();x.fillStyle='#ffd21a';x.fill();x.lineWidth=8;x.strokeStyle='#fff3b0';x.stroke();});
  mal('herz',x=>{x.fillStyle='#ff3b5c';x.beginPath();x.moveTo(128,218);x.bezierCurveTo(20,140,24,44,92,44);x.bezierCurveTo(116,44,128,66,128,78);x.bezierCurveTo(128,66,140,44,164,44);x.bezierCurveTo(232,44,236,140,128,218);x.fill();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(82,86,14,22,.6,0,7);x.fill();});
  mal('muenze',x=>{x.fillStyle='#e08a00';x.beginPath();x.arc(128,134,104,0,7);x.fill();x.fillStyle='#ffc21f';x.beginPath();x.arc(128,122,104,0,7);x.fill();x.lineWidth=12;x.strokeStyle='#ffe07a';x.beginPath();x.arc(128,122,80,0,7);x.stroke();x.fillStyle='#fff6d0';x.font='800 128px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('€',128,132);});});}

// ---------- Umgebung und Raum
const X=6.2,Z0=-9.2,Z1=8,TOR=[-8.6,-6.2];const tor=new THREE.Group(),wiese=new THREE.Group(),linksAlt=new THREE.Group();
const zf=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647;})(4711);
const autos=[];
function raum(){
  scene.add(EW.flaeche('w',-X,X,Z0,Z1+.35));
  // ---- draussen: Wiese, Gehweg, Strasse
  const kachel=(t,g)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/g,1/g);t.anisotropy=8;return t;};
  const ebene=(t,x0,x1,z0,z1,y)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2).translate((x0+x1)/2,y,(z0+z1)/2),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i),-p.getZ(i));const m=new THREE.Mesh(g,flaeche({map:t}));m.receiveShadow=true;scene.add(m);return m;};
  const gras=kachel(leinwand(512,512,x=>{x.fillStyle='#8ad45d';x.fillRect(0,0,512,512);for(let i=0;i<2;i++){x.fillStyle=i?'#93db66':'#86cf59';x.fillRect(i*256,0,256,512);}for(let i=0;i<26;i++){const X=zf()*512,Y=zf()*512,q=24+zf()*40;for(const a of[-512,0,512])for(const b of[-512,0,512]){const g=x.createRadialGradient(X+a,Y+b,2,X+a,Y+b,q);g.addColorStop(0,i%2?'rgba(190,236,120,.38)':'rgba(70,170,80,.26)');g.addColorStop(1,'rgba(120,200,90,0)');x.fillStyle=g;x.fillRect(X+a-q,Y+b-q,q*2,q*2);}}x.lineCap='round';for(let i=0;i<230;i++){const X=zf()*500+6,Y=zf()*496+10,h=7+zf()*8;x.strokeStyle=zf()<.5?'rgba(56,150,66,.5)':'rgba(214,245,150,.6)';x.lineWidth=2.4;for(const a of[-4,0,4]){x.beginPath();x.moveTo(X,Y);x.lineTo(X+a,Y-h);x.stroke();}}}),7);
  ebene(gras,-70,70,-46,Z1+.3,-.16);ebene(gras,-70,70,Z1+13.7,Z1+40,-.16);
  const pflaster=kachel(leinwand(512,512,x=>{x.fillStyle='#d9ccb6';x.fillRect(0,0,512,512);const a=['#f4ebda','#efe4d0','#f8f0e2','#eadfc9'];for(let j=0;j<4;j++)for(let i=-1;i<3;i++){const o=j%2?128:0;x.fillStyle=a[(zf()*4)|0];x.beginPath();x.roundRect(i*256+o+3,j*128+3,250,122,10);x.fill();x.fillStyle='rgba(255,255,255,.4)';x.fillRect(i*256+o+12,j*128+7,232,3);}}),3.6);
  ebene(pflaster,-70,70,Z1+.3,Z1+3.9,-.05);ebene(pflaster,-70,70,Z1+10.7,Z1+13.7,-.05);
  const teer=kachel(leinwand(256,256,x=>{x.fillStyle='#69769a';x.fillRect(0,0,256,256);for(let i=0;i<420;i++){x.fillStyle=zf()<.5?'rgba(255,255,255,.07)':'rgba(30,36,64,.1)';const r=1+zf()*2.4;x.beginPath();x.arc(zf()*256,zf()*256,r,0,7);x.fill();}}),4);
  ebene(teer,-70,70,Z1+3.9,Z1+10.7,-.13);
  const au=new Kit(),fl=(w,d,c,x,y,z)=>au.add(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),c,x,y,z);
  for(let i=-18;i<18;i++)fl(1.9,.17,'#fff6d8',i*3.6,-.122,Z1+7.3);for(const z of[Z1+4.35,Z1+10.3])fl(140,.1,'#e6ebf5',0,-.122,z);for(let i=-32;i<32;i++)for(const z of[Z1+3.95,Z1+10.7])au.box(2.0,.17,.24,i%2?'#ffffff':'#e4dccd',i*2.05,-.16,z,.04);
  for(let i=0;i<6;i++)fl(2.6,.52,'#ffffff',-10.2,-.12,Z1+4.95+i*.94);
  scene.add(au.kacheln(14,matt,false));
  // ---- Waende: die Farbe liegt im Material, damit man sie im Buero aendern kann
  const k=new Kit(),kw=new Kit(),WE='#ffffff',h=2.7,d=.34;
  const wand=(w,hh,dd,x,z)=>{kw.box(w,hh+.4,dd,WE,x,-.4,z,.03);k.box(w+.08,.2,dd+.12,WE,x,hh,z,.07);k.box(w+.07,.72,dd+.07,WE,x,-.4,z,.03);};
  wand(X*2+d*2,h,d,0,Z0-d/2);wand(d,.75,.6,X+d/2,Z0+.3);wand(d,.75,Z1+6.2+d,X+d/2,(Z1-6.2+d)/2);for(const z of[TOR[0],TOR[1]]){k.box(.44,2.1,.44,WE,X+d/2,0,z,.08);k.sph(.22,'#ffc21f',X+d/2,2.3,z);}
  // Vorderwand mit Eingang (links) und Ausgang (rechts)
  wand(1.5,.75,d,-X+.6,Z1+d/2);wand(2.7,.75,d,.15,Z1+d/2);wand(1.25,.75,d,X-.45,Z1+d/2);
  for(const[x,c]of[[-4.25,'#3ccb6c'],[-1.35,'#3ccb6c'],[1.65,'#ff8a3c'],[4.95,'#ff8a3c']]){k.box(.34,1.05,.5,WE,x,0,Z1+d/2,.08);k.sph(.2,c,x,1.18,Z1+d/2);}
  // Fussmatten vor den Tueren
  for(const[x,c]of[[-2.8,'#4fae74'],[3.3,'#e58a52']])k.box(2.1,.05,.85,c,x,-.05,Z1+.9,.02);
  // Fenster hinten mit Fensterbank und hellem Streifen
  const fenster=(k,x,y,z,ry)=>{const q=new Kit();q.box(2.5,1.35,.1,WE,0,0,0,.05);q.box(2.66,.1,.24,WE,0,-.08,.07,.03);for(const s of[-.58,.58]){q.box(1.08,1.12,.06,'#aee6ff',s,.11,.05,.03);q.box(.16,1.0,.01,'#e9fbff',s-.2,.17,.082,.004,0,0,-.28);q.box(.07,1.0,.01,'#e9fbff',s+.02,.17,.082,.004,0,0,-.28);}for(const g of q.l)k.add(g,null,x,y,z,ry);};
  for(const x of[-1.35,4.0])fenster(k,x,.95,Z0+.02,0);
  // linke Wand mit Tor zum Laden (wird beim Kauf durch eine niedrige Wand ersetzt)
  {const q=new Kit(),x=-X-d/2,lz=(LTOR[0]+LTOR[1])/2,w=new Kit();w.box(d,h+.4,Z1-Z0,WE,x,-.4,(Z0+Z1)/2,.03);linksAlt.add(w.mesh(EW.wand.w));q.box(d+.08,.2,Z1-Z0+.12,WE,x,h,(Z0+Z1)/2,.07);q.box(d+.07,.72,Z1-Z0+.07,WE,x,-.4,(Z0+Z1)/2,.03);q.box(.08,.14,Z1-Z0,'#ffcf3f',-X+.02,1.02,(Z0+Z1)/2,.03);
    q.box(.12,2.1,2.7,WE,-X+.03,0,lz,.06);for(let i=0;i<6;i++)q.box(.1,.31,2.36,i%2?'#16b8a0':'#1fcfb4',-X+.08,.05+i*.325,lz,.04);linksAlt.add(q.mesh());
    const t=leinwand(620,190,(x,w,hh)=>{x.fillStyle='#ff4b2e';rr(x,6,6,w-12,hh-12,46);x.fill();x.lineWidth=11;x.strokeStyle='#fff';x.stroke();x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font='800 100px '+FONT;x.fillText('LADEN',w/2,hh/2+8);});const m=new THREE.Mesh(new THREE.PlaneGeometry(2.0,.61),flaeche({map:t,transparent:true}));m.position.set(-X+.2,2.45,lz);m.rotation.y=Math.PI/2;linksAlt.add(m);scene.add(linksAlt);}
  k.cyl(1.25,1.25,.03,'#ff8fb0',-4.3,.005,6.2);k.cyl(1.02,1.02,.034,'#ffd0dd',-4.3,.006,6.2);
  k.prop('couch_pillows',-5.15,0,6.1,Math.PI/2,.8);k.prop('lamp_standing',-5.5,0,7.45,0,.85);k.prop('cactus_medium_A',3.1,0,-8.75,0,.85);
  const LAT=[-23.5,-14,-5.4,5.9,15];for(const x of LAT)k.prop('streetlight',x,-.05,Z1+3.4,Math.PI/2,4.4);k.prop('firehydrant',.2,-.05,Z1+3.2,0,3);k.prop('bench',0,-.05,Z1+.85,0,4.5);
  const baum=(x,z,g,v,K=k)=>D.baum(K,x,z,g,v,x*2.3+z);
  [[-25.2,3,1.15,0],[-25,-5,1.2,1],[-20.5,-12.4,1.0,3],[-4,-12.5,1.1,0],[2.5,-12.2,1.0,2],[7.5,-12.6,1.2,1],[-10,-13,1.1,2],[29.5,-3,1.2,0],[30,4.5,1.05,3],[15.5,-12.8,1.1,0],[22,-12.4,1.05,3],[29,-11,1.2,1],[-14.5,-12.6,1.2,4],[-1,-12.9,1.15,4],[11.3,-12.4,1.1,4],[18.7,-13.1,1.25,4],[26,-12.9,1.1,4],[-26.5,-10,1.2,4],[-12,Z1+15.5,1.2,0],[-3,Z1+16,1.1,2],[6,Z1+15.4,1.2,3],[15,Z1+16,1.15,1]].forEach(a=>baum(...a));
  for(const[x,z,g,v]of[[-23.9,0,1.3,0],[28.6,1,1.3,2],[-6.5,-11.2,1.2,1],[.6,-11.1,1.1,2],[5.1,-11.4,1.2,0],[13.3,-11.2,1.2,1],[20.2,-11.3,1.1,2],[-17.6,-11.3,1.2,0],[-12.2,-11.2,1.1,2],[28.4,-7,1.2,1],[-24,-8.6,1.2,2],[28.6,6.6,1.1,0]])D.busch(k,x,z,g,v);
  // Blumen und weisser Gartenzaun hinter den Gebaeuden
  const BF=['#ff6b9a','#ffffff','#ffd21a','#b78bff','#ff8a3c'];for(let i=0;i<120;i++){const z=-10.1-zf()*2.6,x=-26+zf()*56;D.blume(k,x,z,BF[zf()*5|0],.9+zf()*.5);}for(let i=0;i<22;i++){D.blume(k,28+zf()*2,-9+zf()*16,BF[zf()*5|0],1);D.blume(k,-23.4-zf()*2,-9+zf()*16,BF[zf()*5|0],1);}
  const la=new THREE.BoxGeometry(.16,.85,.05),sp_=new THREE.ConeGeometry(.113,.13,4).rotateY(Math.PI/4).scale(1,1,.35);for(let x=-27.6;x<31;x+=.46){k.add(la,WE,x,.27,-13.9);k.add(sp_,WE,x,.76,-13.9);}for(const y of[.1,.5])for(let x=-26;x<31;x+=4)k.add(new THREE.BoxGeometry(4,.09,.05),'#eef0f5',x,y,-13.94);
  for(const[n,x,z]of[['building_A_withoutBase',-15,-17],['building_E_withoutBase',-9,-18.5],['building_C_withoutBase',-1.5,-18.5],['building_G_withoutBase',6.5,-19],['building_E_withoutBase',-31,-3],['building_C_withoutBase',-22.5,-18.5],['building_C_withoutBase',15.5,-18.5],['building_A_withoutBase',23,-18.5],['building_E_withoutBase',31,-18.5]])k.prop(n,x,-.5,z,x<-14?Math.PI/2:0,4.3);
  scene.add(k.kacheln(8),kw.kacheln(14,EW.wand.w));
  const wk=new Kit();[[9,5.5,1.0,0],[10.4,-1.5,1.15,1],[9.4,-7.5,1.05,2],[14,2,1.2,3],[19,-4,1.1,4],[18,5,1.05,0],[24,0,1.2,1]].forEach(a=>baum(...a,wk));for(const[x,z]of[[7.9,2],[7.8,-4.6],[7.9,7.2]])D.busch(wk,x,z,1.1,(z|0)&1);for(let i=0;i<40;i++)D.blume(wk,7.2+zf()*7,-9+zf()*16.6,BF[zf()*5|0],1);wiese.add(wk.kacheln(9));scene.add(wiese);
  const wl=new Kit();[[-9.2,4,1.05,0],[-9.4,-2,1.2,2],[-9.6,-8,1,1],[-13,1,1.1,3],[-17,5.4,1.05,4],[-16,-4,1.2,0],[-20,0,1.1,1]].forEach(a=>baum(...a,wl));for(const[x,z]of[[-7.9,1.2],[-7.9,-5.6]])D.busch(wl,x,z,1.1,2);for(let i=0;i<40;i++)D.blume(wl,-7.2-zf()*7,-9+zf()*16.6,BF[zf()*5|0],1);linksAlt.add(wl.kacheln(9));
  // Schild
  const s=leinwand(1024,200,(x,w,hh)=>{x.fillStyle='#ff5a3c';rr(x,6,6,w-12,hh-12,60);x.fill();x.lineWidth=14;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font='800 100px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('FATBIKE-WERKSTATT',w/2,hh/2+10);});
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(5.1,1),flaeche({map:s,transparent:true}));sm.position.set(-2.35,2.62,Z0+.3);sm.rotation.x=-.18;sm.castShadow=false;scene.add(sm);
  // Tor zur Fabrik (geht beim Kauf auf)
  const tk=new Kit();for(let i=0;i<5;i++)tk.box(.12,.3,2.0,i%2?'#ffae2b':'#ff8f0f',X+d/2,.03+i*.32,(TOR[0]+TOR[1])/2,.04);tor.add(tk.mesh());
  const s2=leinwand(700,210,(x,w,hh)=>{x.fillStyle='#7c3cf2';rr(x,6,6,w-12,hh-12,46);x.fill();x.lineWidth=11;x.strokeStyle='#fff';x.stroke();x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font='800 104px '+FONT;x.fillText('FABRIK',w/2,hh/2+8);});
  const sb=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.72),flaeche({map:s2,transparent:true,side:THREE.DoubleSide}));sb.position.set(X+d/2,2.55,(TOR[0]+TOR[1])/2);sb.rotation.y=YAW;scene.add(sb,tor);
  const wz=D.werkzeugwand();wz.position.set(-3.95,1.2,Z0+.04);wz.scale.setScalar(.8);scene.add(wz);
  // Strassenlaternen leuchten am Abend
  const lg=prop('streetlight').clone().rotateY(Math.PI/2).scale(4.4,4.4,4.4);lg.computeBoundingBox();const lb=lg.boundingBox,lx=Math.abs(lb.min.x)>lb.max.x?lb.min.x+.3:lb.max.x-.3,lzz=Math.abs(lb.min.z)>lb.max.z?lb.min.z+.3:lb.max.z-.3,lh=lb.max.y-.35,seit=lb.max.x-lb.min.x>lb.max.z-lb.min.z;const LK=LAT.map(x=>seit?[x+lx,Z1+3.4]:[x,Z1+3.4+lzz]);
  const ls=schein(LK.map(([x,z])=>[x,.02,z,3.4]),'#ffb24d',true),lk=schein(LK.map(([x,z])=>[x,lh,z,.8]),'#ffe0a0',false);scene.add(ls,lk);nachtDinge.push({nacht:n=>{ls.material.opacity=.5*n;lk.material.opacity=.8*n;ls.visible=lk.visible=n>.01;}});
  // Autos fahren vorbei (rechts herum: hinten nach links, vorn nach rechts)
  for(const[n,x,z,v]of[['car_hatchback',-20,Z1+6.1,-5.2],['car_sedan',14,Z1+6.1,-5.2],['car_taxi',-8,Z1+8.9,6.0],['car_stationwagon',22,Z1+8.9,6.0]]){const q=new Kit();q.prop(n,0,.13,0,v>0?Math.PI/2:-Math.PI/2,4.6);const m=q.mesh(),f=Math.sign(v),l=schein([[f*2.6,-.1,0,1.5]],'#ffe2a0',true);m.position.set(x,0,z);m.add(l);scene.add(m);autos.push({m,v,l,t:v});nachtDinge.push({nacht:n=>{l.material.opacity=.55*n;l.visible=n>.01;}});}
  stimmung(0);
}
// Autos halten Abstand zueinander und tauchen am anderen Strassenende wieder auf
function autosWeiter(dt){for(const a of autos){let frei=99;for(const b of autos)if(b!==a&&b.v*a.v>0){const d=(b.m.position.x-a.m.position.x)*Math.sign(a.v);if(d>0)frei=Math.min(frei,d);}a.t=lerp(a.t,frei<5?0:a.v,1-Math.exp(-dt*2));const x=a.m.position.x+=a.t*dt;if(Math.abs(x)>48){a.m.position.x=-Math.sign(a.v)*(47+Math.random()*9);}}}
// weiche Kontaktschatten
const aoTex=leinwand(128,128,(x)=>{x.filter='blur(10px)';x.fillStyle='#5a3a1e';rr(x,26,26,76,76,16);x.fill();});
const aoMat=new THREE.MeshBasicMaterial({map:aoTex,transparent:true,opacity:.42,depthWrite:false});
const aoS=sammler(aoMat,1),bodenS=sammler(flaeche({vertexColors:true}));scene.add(aoS.mesh,bodenS.mesh);
const ao=(x,z,w,d)=>aoS.dazu(new THREE.PlaneGeometry(w*1.68,d*1.68).rotateX(-Math.PI/2).translate(x,.014,z));
const boden=(w,d,r,c,x,z,y=.006,t=0)=>bodenS.dazu(paint(mat2d(w,d,r,t).translate(x,y,z),c));
// Lichtschein: weiche helle Flecken, entweder flach am Boden oder zur Kamera gedreht
const scheinTex=leinwand(128,128,x=>{const g=x.createRadialGradient(64,64,2,64,64,63);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
function schein(l,farbe,flach){const S=sammler(new THREE.MeshBasicMaterial({map:scheinTex,color:farbe,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}),3),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-PITCH,YAW,0,'YXZ'));for(const[x,y,z,r]of l){const g=new THREE.PlaneGeometry(r*2,r*2);flach?g.rotateX(-Math.PI/2):g.applyQuaternion(q);S.dazu(g.translate(x,y,z));}S.bauen();S.mesh.frustumCulled=true;S.mesh.receiveShadow=false;S.mesh.matrixAutoUpdate=true;return S.mesh;}

// ---------- Zustand
const G={geld:0,stufe:1,frei:{},kap:2,rep:0,fab:0,zeit:0,ton:true,musik:true,lauf:5,akk:0,mat:0,gold:0,bue:{},auf:null,vib:true,lad:0,park:0,rek:0,parkZeit:0,radan:true,rush:0,tag:true,fps:false,uhr:60,ein:JSON.parse(JSON.stringify(START)),look:{o:0,h:'kurz',own:[0],rad:'#f0372a'}};
try{const s=JSON.parse(localStorage.getItem(SPEICHER)||'null');if(s){G.geld=s.geld|0;G.frei=s.frei||{};G.rep=s.rep|0;G.ton=s.ton!==false;G.musik=s.musik!==false;G.fab=s.fab|0;G.akk=s.akk|0;G.mat=s.mat|0;G.gold=s.gold|0;G.bue=s.bue||{};G.auf=s.auf||null;G.vib=s.vib!==false;G.weg_seit=s.zp||0;G.lad=s.lad|0;G.park=s.park|0;G.rek=s.rek|0;G.parkZeit=s.pz||0;G.radan=s.radan!==false;Object.assign(G.look,s.look||{});G.tag=s.tag!==false;G.fps=!!s.fps;if(s.ein)for(const k in G.ein)G.ein[k]=Array.isArray(G.ein[k])?s.ein[k]||G.ein[k]:{...G.ein[k],...s.ein[k]};}}catch(e){}
// Verbesserungen aus dem Buero: Wirkung je Stufe
const BUE={lohn:{n:'Reparatur-Lohn',i:'geld',p:200,f:2.1,w:.2,t:l=>'+'+l*20+' % pro Reparatur'},helfer:{n:'Helfer-Tempo',i:'rad',p:300,f:2.1,w:.08,t:l=>'+'+l*8+' % schneller'},gold:{n:'Goldkunden',i:'stern',p:250,f:2.1,w:.02,t:l=>'Chance '+(8+l*2)+' %'},fab:{n:'Fatbike-Preis',i:'motorrad',p:800,f:2,w:.15,t:l=>'+'+l*15+' % in der Fabrik',ab:'halle'},laden:{n:'Laden-Preise',i:'helm',p:2000,f:2,w:.15,t:l=>'+'+l*15+' % im Laden',ab:'laden'}};
const wohl=()=>Object.keys(G.ein.d).length*.02,fak=k=>(1+(G.bue[k]||0)*BUE[k].w)*(k==='lohn'||k==='fab'||k==='laden'?1+wohl():1),buePreis=k=>Math.round(BUE[k].p*Math.pow(BUE[k].f,G.bue[k]||0)/10)*10;
const vib=m=>{if(G.vib&&navigator.vibrate)try{navigator.vibrate(m);}catch(e){}};
const gezahlt={};let FB=null,LA=null,PK=null;const rush=()=>G.rush>0?2:1;
function sichern(){try{let g=G.geld+($('#wieder').hidden?0:G.offen||0);for(const s of staende)g+=s.kasse.n*5;if(FB&&FB.kasse)g+=FB.kasse.n*20;if(LA&&LA.kasse)g+=LA.kasse.n*20;for(const k in gezahlt)if(!G.frei[k])g+=gezahlt[k];localStorage.setItem(SPEICHER,JSON.stringify({geld:g,frei:G.frei,rep:G.rep,fab:G.fab,ton:G.ton,musik:G.musik,vib:G.vib,akk:G.akk,mat:G.mat,gold:G.gold,bue:G.bue,auf:G.auf,zp:Date.now(),lad:G.lad,park:G.park,rek:G.rek,pz:G.parkZeit,radan:G.radan,look:G.look,tag:G.tag,fps:G.fps,ein:G.ein}));}catch(e){}}
const klang=new Klang(()=>G.ton,()=>G.musik);

// Verzoegertes in Spielzeit (haelt an, wenn das Spiel pausiert)
const termine=[];const spaeter=(t,f)=>termine.push({t,f});function termineWeiter(dt){for(let i=termine.length-1;i>=0;i--){const k=termine[i];if((k.t-=dt)<=0){termine.splice(i,1);k.f();}}}
// ---------- Bewegliche Kleinteile
const fluege=[];
function fliege(o,von,nach,dauer,fertig,hoch=1.6,dreh=6){scene.add(o);o.position.copy(von);fluege.push({o,von:von.clone(),nach,t:0,dauer,fertig,hoch,dreh});}
const tv=V(0,0,0);
function fluegeWeiter(dt){for(let i=fluege.length-1;i>=0;i--){const f=fluege[i];f.t+=dt/f.dauer;const t=Math.min(f.t,1),z=typeof f.nach==='function'?f.nach(tv):f.nach,e=t*t*(3-2*t);f.o.position.lerpVectors(f.von,z,e);f.o.position.y+=Math.sin(t*Math.PI)*f.hoch;if(f.dreh){f.o.rotation.y=f.dreh*(1-t);}if(t>=1){fluege.splice(i,1);scene.remove(f.o);f.fertig&&f.fertig();}}}
const KN=160,konf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.14,.1),flaeche({side:THREE.DoubleSide}),KN);konf.frustumCulled=false;const kp=[];for(let i=0;i<KN;i++){kp.push({l:0,p:V(0,0,0),v:V(0,0,0),r:V(0,0,0)});konf.setColorAt(i,new THREE.Color(['#ff5d5d','#ffc93c','#3ccb6c','#4aa3ff','#a56bff','#ffffff'][i%6]));}scene.add(konf);let kn=0;
function konfetti(x,y,z,n=40,k=1){for(let i=0;i<n;i++){const p=kp[kn++%KN];p.l=1.1+Math.random()*.6;p.p.set(x,y,z);const a=Math.random()*6.28,s=(1+Math.random()*2.6)*k;p.v.set(Math.cos(a)*s,(3.5+Math.random()*4)*k,Math.sin(a)*s);p.r.set(a,a*3,a*7);}}
const mm=new THREE.Matrix4(),mq=new THREE.Quaternion(),me=new THREE.Euler(),ms=V(1,1,1);
let konfAn=0;function konfWeiter(dt){let an=0;for(let i=0;i<KN;i++)if(kp[i].l>0){an=1;break;}if(!an&&!konfAn){konf.visible=false;return;}konfAn=an;konf.visible=true;for(let i=0;i<KN;i++){const p=kp[i];if(p.l>0){p.l-=dt;p.v.y-=14*dt;p.p.addScaledVector(p.v,dt);if(p.p.y<.03){p.p.y=.03;p.v.set(0,0,0);}p.r.x+=dt*9;p.r.z+=dt*7;}const s=clamp(p.l*3,0,1);me.set(p.r.x,p.r.y,p.r.z);mm.compose(p.p,mq.setFromEuler(me),ms.set(s,s,s));konf.setMatrixAt(i,mm);}konf.instanceMatrix.needsUpdate=true;}
// Funken und Farbnebel
const FN=200,funk=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({toneMapped:false}),FN);funk.frustumCulled=false;const fp=[];for(let i=0;i<FN;i++){fp.push({l:0,d:1,p:V(0,0,0),v:V(0,0,0),g:0,s:0});funk.setColorAt(i,new THREE.Color('#fff'));}scene.add(funk);let fn=0;const fc=new THREE.Color();
function funken(x,y,z,n,c,v,g,s,d,vx=0,vy=0,vz=0){fc.set(c);for(let i=0;i<n;i++){const j=fn++%FN,p=fp[j],a=Math.random()*6.28;p.l=p.d=d*(.6+Math.random()*.6);p.p.set(x,y,z);p.v.set(vx+Math.cos(a)*v*Math.random(),vy+Math.random()*v*1.3,vz+Math.sin(a)*v*Math.random());p.g=g;p.s=s;funk.setColorAt(j,fc);}funk.instanceColor.needsUpdate=true;}
let funkAn=0;function funkWeiter(dt){let an=0;for(let i=0;i<FN;i++)if(fp[i].l>0){an=1;break;}if(!an&&!funkAn){funk.visible=false;return;}funkAn=an;funk.visible=true;for(let i=0;i<FN;i++){const p=fp[i];let s=0;if(p.l>0){p.l-=dt;p.v.y-=p.g*dt;p.p.addScaledVector(p.v,dt);if(p.p.y<.04)p.p.y=.04;s=p.s*clamp(p.l/p.d*1.6,0,1);}mm.makeScale(s,s,s);mm.setPosition(p.p);funk.setMatrixAt(i,mm);}funk.instanceMatrix.needsUpdate=true;}
const pops=[];function pop(o,d=.45){o.scale.setScalar(.01);pops.push({o,t:0,d});}
function popsWeiter(dt){for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t+=dt/p.d;const t=Math.min(p.t,1),s=1+2.4*Math.pow(t-1,3)+1.4*Math.pow(t-1,2);p.o.scale.setScalar(Math.max(.01,t>=1?1:s));if(t>=1)pops.splice(i,1);}}

// Sprechblase mit Symbol, Fortschrittsring
const ringTex={};const ringBild=ic=>{if(ringTex[ic])return ringTex[ic];const t=leinwand(136,136,x=>{if(ic!=='-'){x.drawImage(ICON[ic],0,0,136,136);return;}x.scale(2,2);x.translate(34,34);x.rotate(.75);x.strokeStyle='#4d5362';x.lineCap='round';x.lineWidth=13;x.beginPath();x.moveTo(0,26);x.lineTo(0,-6);x.stroke();x.lineWidth=10;x.beginPath();x.arc(0,-17,12,-Math.PI*.25,Math.PI*1.25);x.stroke();});return ringTex[ic]=t;};
const ringGeo=new THREE.PlaneGeometry(1,1);
const ringStoff=()=>new THREE.ShaderMaterial({uniforms:{p:{value:0},f:{value:new THREE.Color()},m:{value:null}},transparent:true,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 u;void main(){u=(uv-.5)*160.;vec4 q=modelViewMatrix*vec4(0.,0.,0.,1.);q.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));gl_Position=projectionMatrix*q;}',
  fragmentShader:`varying vec2 u;uniform float p;uniform vec3 f;uniform sampler2D m;void main(){float r=length(u),w=fwidth(r)+.3,a=1.-smoothstep(70.-w,70.+w,r);if(a<.01)discard;float b=1.-smoothstep(9.-w,9.+w,abs(r-54.)),k=atan(u.x,u.y);if(k<0.)k+=6.28319;
    float e=p*6.28319,an=step(k,e);vec2 A=vec2(0.,54.),B=vec2(sin(e),cos(e))*54.;an=max(an,step(min(distance(u,A),distance(u,B)),9.));vec3 c=mix(vec3(1.),mix(vec3(.78,.80,.87),f,an),b);vec2 t=u/68.+.5;if(all(greaterThan(t,vec2(0.)))&&all(lessThan(t,vec2(1.)))){vec4 q=texture2D(m,t);c=mix(c,q.rgb,q.a);}gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
  }`});
function schild(w){let s;if(w===160){s=new THREE.Mesh(ringGeo,ringStoff());s.castShadow=false;}else s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,toneMapped:false}));s.renderOrder=20;s.visible=false;scene.add(s);return s;}
const blasen={};function blasenBild(ic){const key=ic.join();if(blasen[key])return blasen[key];return blasen[key]=leinwand(256,176,(x,w)=>{const b=[0,136,226,250][ic.length],a=(w-b)/2;x.shadowColor='rgba(40,30,60,.28)';x.shadowBlur=10;x.shadowOffsetY=5;x.fillStyle='#fff';x.beginPath();x.roundRect(a,10,b,126,40);x.fill();x.beginPath();x.moveTo(w/2-20,132);x.lineTo(w/2,162);x.lineTo(w/2+20,132);x.fill();x.shadowColor='transparent';ic.forEach((n,i)=>{const gr=ic.length>2?80:112,cx=w/2+(i-(ic.length-1)/2)*(ic.length>2?78:100);x.drawImage(ICON[n],cx-gr/2,73-gr/2,gr,gr);});});}
function blase(s,ic){if(!ic.length)return;const t=blasenBild(ic),m=s.material;if(m.map===t)return;if(!m.map)m.needsUpdate=true;m.map=t;}
function ring(s,p,c='#3ccb6c',ic='-'){const u=s.material.uniforms;u.p.value=clamp(p,0,1);if(s.userData.c!==c){s.userData.c=c;u.f.value.set(c);}if(s.userData.i!==ic){s.userData.i=ic;u.m.value=ringBild(ic);}}
function zahl(txt,x,y,z,c='#fff'){const e=document.createElement('div');e.className='plus';e.textContent=txt;e.style.color=c;tv.set(x,y,z).project(cam);e.style.left=(tv.x*.5+.5)*100+'%';e.style.top=(-tv.y*.5+.5)*100+'%';$('#ui').append(e);setTimeout(()=>e.remove(),1000);}

// ---------- Geldstapel
const scheinM=D.scheinGeo(),GN=72,gIm=new THREE.InstancedMesh(scheinM,toy,GN),gL=[];gIm.castShadow=true;gIm.receiveShadow=true;gIm.frustumCulled=false;gIm.count=0;gIm.visible=false;scene.add(gIm);const gv=V(0,0,0),gEins=V(1,1,1),gOben=V(0,1,0);
function geldFlug(von,nach,dauer,fertig,hoch=1.6){if(gL.length>=GN){fertig&&fertig();return;}gL.push({von:von.clone(),nach,t:0,dauer,fertig,hoch});}
function geldWeiter(dt){if(!gL.length){gIm.visible=false;return;}let n=0;for(let i=gL.length-1;i>=0;i--){const f=gL[i];f.t+=dt/f.dauer;const t=Math.min(f.t,1),z=typeof f.nach==='function'?f.nach(tv):f.nach,e=t*t*(3-2*t);gv.lerpVectors(f.von,z,e);gv.y+=Math.sin(t*Math.PI)*f.hoch;if(t>=1){gL.splice(i,1);f.fertig&&f.fertig();continue;}gIm.setMatrixAt(n++,mm.compose(gv,mq.setFromAxisAngle(gOben,6*(1-t)),gEins));}gIm.count=n;gIm.visible=n>0;gIm.instanceMatrix.needsUpdate=true;}
class Kasse{constructor(x,z,wert=5){this.wert=wert;this.p=V(x,0,z);this.n=0;this.im=new THREE.InstancedMesh(scheinM,toy,72);this.im.castShadow=this.im.receiveShadow=true;this.im.boundingSphere=new THREE.Sphere(V(x,.6,z),1.5);this.im.count=0;this.an=true;scene.add(this.im);for(let i=0;i<72;i++){const s=i%6,l=i/6|0;mm.makeTranslation(x+(s%3-1)*.46,.05+l*.092,z+((s/3|0)-.5)*.3);this.im.setMatrixAt(i,mm);}this.im.instanceMatrix.needsUpdate=true;this.t=0;this.mat=boden(1.6,.85,.2,'#dff5e4',x,z,.01);this.r=boden(1.6,.85,.2,'#3ccb6c',x,z,.013,.06);}
  set(n){this.n=n;this.im.count=Math.min(n,72);this.im.visible=this.an&&n>0;}
  sichtbar(v){this.an=v;this.mat.visible=this.r.visible=v;this.im.visible=v&&this.n>0;}
  tick(dt){if(!this.n)return;const d=Math.hypot(sp.position.x-this.p.x,sp.position.z-this.p.z);if(d>1.5)return;this.t-=dt;while(this.t<=0&&this.n>0){this.t+=Math.max(.016,.05-this.n*.0006);const q=Math.max(1,Math.ceil(this.n/45));this.set(this.n-q);const h=Math.min(this.n,71)/6*.092;G.geld+=this.wert*q;klang.geld();geldFlug(tv.set(this.p.x+(Math.random()-.5),h,this.p.z).clone(),o=>o.copy(sp.position).setY(1.1),.28,null,1.1);this.summe=(this.summe||0)+this.wert*q;if(!this.n){zahl('+'+this.summe.toLocaleString('de-DE')+' €',sp.position.x,2.7,sp.position.z,'#3ccb6c');this.summe=0;sichern();}}}}

// Geld fliegt in hoechstens 26 Buendeln auf den Stapel
function zahle(kasse,von,n,warte=0){const f=Math.min(n,26);let rest=n;for(let i=0;i<f;i++){const m=Math.ceil(rest/(f-i));rest-=m;spaeter(warte+i*.028,()=>geldFlug(von,V(kasse.p.x,.1+Math.min(kasse.n,60)*.015,kasse.p.z),.38,()=>kasse.set(kasse.n+m),1.3));}}
// ---------- Kollision
const kisten=[];const kiste=(x,z,w,d)=>{const k={x,z,w:w/2,d:d/2};kisten.push(k);return k;};
// Wer frontal gegen etwas laeuft, wird sanft um die naechste Ecke gefuehrt
function schieb(p,r=.36,vx=0,vz=0,dt=0){for(const k of kisten){const dx=p.x-k.x,dz=p.z-k.z,ox=k.w+r-Math.abs(dx),oz=k.d+r-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz){p.x+=Math.sign(dx||1)*ox;if(vx*dx<0&&Math.abs(vz)<Math.abs(vx)*.6)p.z+=(Math.abs(vz)>.6?Math.sign(vz):Math.sign(dz||1))*Math.abs(vx)*.75*dt;}else{p.z+=Math.sign(dz||1)*oz;if(vz*dz<0&&Math.abs(vx)<Math.abs(vz)*.6)p.x+=(Math.abs(vx)>.6?Math.sign(vx):Math.sign(dx||1))*Math.abs(vz)*.75*dt;}}}p.x=clamp(p.x,(LA&&LA.offen?LX0:-X)+r,(FB&&FB.offen?HX1:X+.4)-r);p.z=clamp(p.z,Z0+r+.1,Z1-r);}
const torK=kiste(X+.17,-7.4,.34,2.4);kiste(X+.17,-8.95,.34,.8);kiste(X+.17,1,.34,14.2);
// Wegsuche fuer Helfer (A* auf einem 0,4er-Raster)
const GX=Math.ceil((HX1-LX0)/.4),GZ=Math.ceil((Z1-Z0)/.4);let gitter=null,gn=-1;const wG=new Float32Array(GX*GZ),wF=new Float32Array(GX*GZ),wV=new Int32Array(GX*GZ),wZ=new Uint8Array(GX*GZ);
function gitterBauen(){gitter=new Uint8Array(GX*GZ);for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const x=LX0+i*.4+.2,z=Z0+j*.4+.2;let b=x<(LA&&LA.offen?LX0:-X)+.35||z<Z0+.4||z>Z1-.35||x>(FB.offen?HX1-.35:X-.3);if(!b)for(const k of kisten)if(Math.abs(x-k.x)<k.w+.3&&Math.abs(z-k.z)<k.d+.3){b=true;break;}gitter[i+j*GX]=b?1:0;}gn=stand_();}
const stand_=()=>kisten.length+(FB.offen?.5:0)+(LA&&LA.offen?.25:0);
function weg(a,b){if(gn!==stand_())gitterBauen();const fr=p=>{let i=clamp((p.x-LX0)/.4|0,0,GX-1),j=clamp((p.z-Z0)/.4|0,0,GZ-1);if(!gitter[i+j*GX])return i+j*GX;for(let r=1;r<6;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const I=i+di,J=j+dj;if(I>=0&&J>=0&&I<GX&&J<GZ&&!gitter[I+J*GX])return I+J*GX;}return i+j*GX;};
  const s=fr(a),e=fr(b),ex=e%GX,ez=e/GX|0,g=wG.fill(1e9),vor=wV.fill(-1),zu=wZ.fill(0),f=wF,H=[s];g[s]=0;f[s]=0;
  const rein=n=>{let i=H.push(n)-1;while(i){const p=(i-1)>>1;if(f[H[p]]<=f[n])break;H[i]=H[p];i=p;}H[i]=n;},raus=()=>{const o=H[0],n=H.pop();if(H.length){let i=0;for(;;){let k=2*i+1;if(k>=H.length)break;if(k+1<H.length&&f[H[k+1]]<f[H[k]])k++;if(f[H[k]]>=f[n])break;H[i]=H[k];i=k;}H[i]=n;}return o;};
  while(H.length){const c=raus();if(c===e)break;if(zu[c])continue;zu[c]=1;const x=c%GX,y=c/GX|0;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const X_=x+dx,Y_=y+dy;if(X_<0||Y_<0||X_>=GX||Y_>=GZ)continue;const n=X_+Y_*GX;if(gitter[n]||zu[n]||(dx&&dy&&(gitter[x+dx+y*GX]||gitter[x+(y+dy)*GX])))continue;const q=g[c]+(dx&&dy?1.414:1);if(q<g[n]){g[n]=q;vor[n]=c;f[n]=q+Math.hypot(ex-X_,ez-Y_);rein(n);}}}
  const l=[];for(let c=e;c>=0&&c!==s;c=vor[c])l.push({x:LX0+(c%GX)*.4+.2,z:Z0+(c/GX|0)*.4+.2});l.reverse();const o=[];for(let i=0;i<l.length;i++){const p=l[i-1],n=l[i+1];if(p&&n&&Math.abs((n.x-l[i].x)-(l[i].x-p.x))<.01&&Math.abs((n.z-l[i].z)-(l[i].z-p.z))<.01)continue;o.push(l[i]);}o.push({x:b.x,z:b.z});return o;}


// ---------- Traeger (Spieler + Mechaniker)
function traeger(f,kap){f.stapel=[];f.kap=kap;if(!f.halter){f.halter=new THREE.Group();f.add(f.halter);}f.t=0;f.unterwegs=0;}
function stapelOrdnen(f){let y=.86;for(const o of f.stapel){o.userData.y=y;y+=D.wareH(o.userData.t);}f.pose=f.stapel.length||f.unterwegs?'tragen':null;}
function nimm(f,t,von){if(f.stapel.length+f.unterwegs>=f.kap)return false;f.unterwegs++;stapelOrdnen(f);const o=D.ware(t);fliege(o,von,z=>f.localToWorld(z.set(0,.95+f.stapel.length*.25,.62)),.3,()=>{f.unterwegs--;o.userData.t=t;o.position.set(0,1,.6);o.rotation.set(0,0,0);f.halter.add(o);f.stapel.push(o);stapelOrdnen(f);o.position.y=o.userData.y+.12;if(f===sp)klang.plopp(1+f.stapel.length*.12);},.9);return true;}
function gib(f,t,nach,fertig){const i=f.stapel.map(o=>o.userData.t).lastIndexOf(t);if(i<0)return false;const o=f.stapel.splice(i,1)[0];const p=o.getWorldPosition(V(0,0,0));f.halter.remove(o);stapelOrdnen(f);fliege(o,p,nach,.32,fertig,.9);return true;}
function stapelWeiter(f,dt,v){const n=f.stapel.length;f.stapel.forEach((o,i)=>{const k=(i+1)/3;f.wz=(f.wz||0);o.position.y=lerp(o.position.y,o.userData.y+(v>0?Math.sin(G.zeit*16+i*.5)*.012*(i+1):0),1-Math.exp(-dt*14));o.position.z=lerp(o.position.z,.60-(v*.018*k*k),1-Math.exp(-dt*8));o.position.x=lerp(o.position.x,0,1-Math.exp(-dt*10));});}

// ---------- Hebebuehnen
const SX=3.7,SZ=[3.7,-.15,-4.0],SF=['#2fc4c4','#ff9f2e','#a56bff'],HEB=.44;
class Stand{constructor(i){this.i=i;this.x=SX;this.z=SZ[i];this.offen=false;this.kunde=null;this.braucht=[];this.fort=0;this.ring=schild(160,160);this.ring.scale.setScalar(1.0);this.kasse=new Kasse(1.05,this.z+.95);this.kasse.sichtbar(false);this.reserv=0;}
  auf(neu){this.offen=true;const g=this.g=new THREE.Group();g.position.set(this.x,0,this.z);scene.add(g);const b=D.hebebuehne(SF[this.i]);g.add(b);this.m=[boden(4.5,3.3,.35,'#ffffff',this.x-.05,this.z,.005),boden(4.3,3.1,.28,SF[this.i],this.x-.05,this.z,.008),boden(4.0,2.8,.2,'#e9eef5',this.x-.05,this.z,.011)];ao(this.x,this.z,2.5,1.05);kiste(this.x,this.z,2.5,.95);this.kasse.sichtbar(true);if(neu){pop(g);konfetti(this.x,1,this.z,60);klang.fanfare();}}
  nah(p){return Math.abs(p.x-this.x)<2.15&&Math.abs(p.z-this.z)<1.6;}
  arbeiter(f,dt){if(!this.kunde||!this.da)return false;const r=this.kunde.rad;
    if(this.braucht.length){const t=this.braucht.find(t=>f.stapel.some(o=>o.userData.t===t));f.t-=dt;if(t&&f.t<=0){f.t=.25;this.braucht.splice(this.braucht.indexOf(t),1);this.einbau=(this.einbau||0)+1;
      gib(f,t,z=>r.localToWorld(t==='reifen'?z.set(.68,.42,0):z.set(-.34,.6,0)),()=>{this.einbau--;t==='reifen'?r.neuReifen():(r.ak.visible=true);klang.plopp(.8);konfetti(this.x,1.2,this.z,6,.5);});}return true;}
    if(!this.einbau){this.fort+=dt/1.7*(f===sp?1:fak('helfer'));this.aktiv=.15;if((this.ht=(this.ht||0)-dt)<=0){this.ht=.42;klang.schraube();konfetti(this.x+(Math.random()-.5),1.2,this.z,3,.45);}if(this.fort>=1)this.fertig();}return true;}
  fertig(){const k=this.kunde;const n=this.lohn/5;const s=V(k.position.x,1.4,k.position.z);zahle(this.kasse,s,n);if(k.braucht.includes('akku'))G.akk++;if(k.gold){G.gold++;funken(k.position.x,2.2,k.position.z,24,'#ffd21a',3.5,6,.08,.9);}
    klang.fertig();konfetti(this.x,1.6,this.z,36);this.kunde=null;this.da=false;this.fort=0;this.ring.visible=false;G.rep++;k.abfahrt(this);spaeter(1.2,sichern);}
  tick(dt){this.kasse.tick(dt);this.aktiv=Math.max(0,(this.aktiv||0)-dt);const s=this.ring;s.visible=!!this.kunde&&this.da&&!this.braucht.length&&!this.einbau;if(s.visible){ring(s,this.fort);s.position.set(this.x,3.0,this.z);const q=1.05+(this.aktiv?Math.sin(G.zeit*14)*.05:0);s.scale.set(q,q,1);}}
}
const staende=[];

// ---------- Kunden
const EIN=-2.8,schlange=[],kunden=[];
const platz=i=>[V(EIN,0,5.0),V(EIN,0,7.35),V(EIN,0,9.9),V(EIN-2.6,0,10.1)][i];
class Kunde{constructor(o={}){const f=this.f=F.kunde();this.position=f.position;f.position.set(-15,0,Z1+2.1);f.rotation.y=Math.PI/2;this.gold=!o.kauf&&G.rep>5&&Math.random()<.08+.02*(G.bue.gold||0);scene.add(f);this.rad=new D.Rad(this.gold?'#ffd21a':D.RADF[Math.random()*7|0]);scene.add(this.rad);
    const r=Math.random();this.braucht=G.frei.akku&&r<.42?(r<.14?['reifen','akku']:['akku']):['reifen'];if(o.kauf)this.braucht=[];if(this.braucht.includes('reifen'))this.rad.platt();if(this.braucht.includes('akku'))this.rad.ak.visible=false;
    this.bl=schild(256,176);this.bl.scale.set(1.9,1.3,1);this.weg=[];this.v=0;this.art='schieben';this.radMit();}
  radMit(){const r=this.f.rotation.y,R=this.rad;R.position.set(this.position.x+Math.cos(r)*-.55+Math.sin(r)*.12,this.position.y,this.position.z+Math.sin(r)*.55+Math.cos(r)*.12);R.rotation.y=r-Math.PI/2;}
  gehe(l,dann){this.weg=l.map(p=>V(p[0],0,p[1]));this.dann=dann;}
  tick(dt){const f=this.f,fahr=this.art==='fahren',ziel=this.weg[0];const vmax=fahr?6:2.9;let v=0;
    if(ziel){const dx=ziel.x-f.position.x,dz=ziel.z-f.position.z,d=Math.hypot(dx,dz);if(d<(this.weg.length>1?(fahr?.7:.3):.06)){this.weg.shift();if(!this.weg.length&&this.dann){const g=this.dann;this.dann=null;g();}}else{this.v=Math.min(vmax,this.v+dt*(fahr?4:9));v=Math.min(this.v,this.weg.length===1&&!fahr?Math.max(.8,d*4):99);const s=Math.min(d,v*dt);const w=Math.atan2(dx,dz);f.rotation.y=angLerp(f.rotation.y,w,1-Math.exp(-dt*(fahr?7:9)));f.position.x+=dx/d*s;f.position.z+=dz/d*s;}}
    else{this.v=0;if(this.blick!=null)f.rotation.y=angLerp(f.rotation.y,this.blick,1-Math.exp(-dt*9));}
    if(fahr){f.ph+=v*dt*2.4;this.rad.position.set(f.position.x,0,f.position.z);this.rad.rotation.y=f.rotation.y-Math.PI/2;this.rad.rollen(v*dt);const s=Math.sin(f.rotation.y),c=Math.cos(f.rotation.y);f.position.y=.5;f.mesh.position.z=-.2;}
    else{f.play(v>.3?(v>2?'Walking_A':'Walking_A'):(this.jubel>0?'Cheer':'Idle'),.18,v>.3?Math.max(.8,v/1.75):1);if(this.jubel>0)this.jubel-=dt;if(this.art==='schieben'){f.pose='schieben';this.radMit();this.rad.rollen(v*dt);}else f.pose=f.stapel&&(f.stapel.length||f.unterwegs)?'tragen':null;}
    if(this.gold&&f.visible&&(this.gt=(this.gt||0)-dt)<=0){this.gt=.16;funken(this.rad.position.x+(Math.random()-.5)*1.4,.4+Math.random()*1.0,this.rad.position.z+(Math.random()-.5)*1.4,1,'#fff0a0',.3,-.6,.06,.7);}
    f.update(dt);const b=this.bl;if(b.visible){b.position.set(f.position.x,3.0*f.scale.y+Math.sin(G.zeit*3+this.position.x)*.05,f.position.z);}
  }
  zumStand(s){this.stand=s;s.kunde=this;s.da=false;s.braucht=[...this.braucht];s.lohn=(this.braucht.includes('reifen')?30:0)+(this.braucht.includes('akku')?50:0);s.lohn=Math.round(s.lohn*fak('lohn')*(this.gold?3:1)*rush()/5)*5;s.fort=0;this.bl.visible=false;
    this.gehe([[-.45,5.0],[-.45,s.z+.2],[1.0,s.z-.9]],()=>{this.art='warten';const r=this.rad,p0=r.position.clone(),w0=r.rotation.y;let t=0;this.hub=dt=>{t+=dt/.55;const k=sst(0,1,t);r.position.lerpVectors(p0,tv.set(s.x,HEB,s.z),k);r.position.y=HEB*k+Math.sin(k*Math.PI)*.5;r.rotation.y=angLerp(w0,0,k);r.rotation.z*=1-k;if(t>=1){this.hub=null;s.da=true;if(this.braucht.includes('reifen'))r.ohneReifen();this.bl.visible=true;}};this.gehe([[.95,s.z-.85]]);this.blick=Math.PI/2;});}
  abfahrt(s){blase(this.bl,['herz']);this.bl.visible=true;this.jubel=1.0;this.blick=Math.PI/2;const r=this.rad;const p0=r.position.clone();let t=-1.6;this.hub=dt=>{t+=dt/.55;if(t<0)return;const k=sst(0,1,t);r.position.lerpVectors(p0,tv.set(.35,0,s.z-.3),k);r.position.y=HEB*(1-k)+Math.sin(k*Math.PI)*.5;r.rotation.y=-Math.PI/2*k;if(t>=1){this.hub=null;this.bl.visible=false;this.art='fahren';this.f.position.set(r.position.x,.5,r.position.z);this.f.rotation.y=0;this.f.play('Sit_Chair_Idle',.1);this.f.pose='fahren';this.v=.5;this.blick=null;
      this.gehe([[.35,5.6],[1.6,6.7],[3.3,7.6],[3.5,9.6],[6,10.3],[24,10.4]],()=>this.weg_());}};}
  weg_(){scene.remove(this.f,this.rad,this.bl);F.zurueck(this.f);this.bl.material.dispose();const i=kunden.indexOf(this);if(i>=0)kunden.splice(i,1);}
}
let spawn=0;
function kundenWeiter(dt){spawn-=dt;if(spawn<=0&&schlange.length<3&&kunden.length<9){spawn=rush()>1?1.2:2.6;const k=new Kunde();kunden.push(k);schlange.push(k);k.i=-1;}
  schlange.forEach((k,i)=>{if(k.i!==i){const neu=k.i<0;k.i=i;k.da=false;const p=platz(i);const l=[];if(neu&&i<2)l.push([EIN,10.1]);l.push([p.x,p.z]);k.gehe(l,()=>{k.da=true;});k.blick=Math.PI;}});
  const e=schlange[0];for(const k of kunden){k.hub&&k.hub(dt);k.tick(dt);const s=k.stand;if(k===e&&k.da){k.bl.visible=true;blase(k.bl,k.gold?['stern',...k.braucht]:k.braucht);}else if(s&&s.kunde===k&&s.da){k.bl.visible=s.braucht.length>0;if(k.bl.visible)blase(k.bl,k.gold?['stern',...s.braucht]:s.braucht);}}}

// ---------- Empfang
const EMP={x:EIN,z:1.95,p:0};let empRing,empZone;
function empfangWeiter(dt){const k=schlange[0],s=staende.find(s=>s.offen&&!s.kunde),da=G.frei.empfang?!!empF:Math.hypot(sp.position.x-EMP.x,sp.position.z-EMP.z)<1.15;empRing.visible=false;
  if(k&&k.da&&s&&da){EMP.p+=dt/(G.frei.empfang?1.6:.9);empRing.visible=true;ring(empRing,EMP.p,'#8a5cf0','rad');if(EMP.p>=1){EMP.p=0;klang.glocke();schlange.shift();k.zumStand(s);}}else EMP.p=Math.max(0,EMP.p-dt*2);}
let empF=null;const mechs=[];

// ---------- Lager: Reifenregal, Akku-Station
const REG={x:-5.45,z:-1.35},REGZ={x:-4.15,z:-1.35},AK={x:-5.1,z:-5.6},AKZ={x:-3.55,z:-5.6};let akkus=[],akT=0,regZone,akG;
const inZone=(p,z,w=1.0,d=1.5)=>Math.abs(p.x-z.x)<w&&Math.abs(p.z-z.z)<d;
// Woher kommt welches Teil? (Ort zum Hinstellen, Ort der Ware)
const HER={reifen:{p:REGZ,w:1,d:1.5,o:()=>V(REG.x+.3,1.3,REG.z+(Math.random()-.5)*1.6)},akku:{p:AKZ,w:1,d:1.4,o:()=>V(AK.x+.4,1.1,AK.z)}};for(const t in LAGERORT){const l=LAGERORT[t];HER[t]={p:l,w:1.15,d:.62,halle:1,o:()=>V(l.px+(Math.random()-.5)*.6,1.05,l.pz)};}
for(const t in LADORT){const l=LADORT[t];HER[t]={p:l,w:1.15,d:.62,halle:1,o:()=>V(l.px+(Math.random()-.5)*.6,1.05,l.pz)};}
const offenL=t=>LADORT[t]?LA.offen&&LA.an.some(a=>a.q.w===t):t==='reifen'||(t==='akku'?G.frei.akku&&akkus.length>0:FB.offen&&FB.an.some(a=>a.q.w===t));
// Haende voll mit dem falschen Teil? Dann geht eines zurueck an seinen Platz (sonst kaeme man nicht weiter)
function zurueck(f,t){if(f.stapel.length+f.unterwegs<f.kap)return false;const o=f.stapel.find(o=>o.userData.t!==t);if(!o)return false;const a=o.userData.t;gib(f,a,HER[a].o());f.lt=.16;return true;}
function lager(f,dt){f.lt=(f.lt||0)-dt;if(f.lt>0)return;for(const t in HER){const h=HER[t];if((f.will&&f.will!==t)||!offenL(t)||!inZone(f.position,h.p,h.w,h.d))continue;if(f===sp&&!sp.laeuft&&zurueck(f,t))return;if(f.stapel.length+f.unterwegs>=f.kap)return;let von=h.o();if(t==='akku'){const a=akkus.pop();von=a.getWorldPosition(V(0,0,0));akG.remove(a);}nimm(f,t,von);f.lt=h.halle?.16:.26;return;}}
function akkuWeiter(dt){if(!G.frei.akku||!akG)return;if(akkus.length<6){akT+=dt/2.4;if(akT>=1){akT=0;const i=akkus.length,a=D.akku();a.position.set(.42,.97+(i/3|0)*.2,-.62+(i%3)*.62);a.rotation.y=Math.PI/2*0+.0;akG.add(a);akkus.push(a);pop(a,.3);}}}

// ---------- Freischalten
const PLAN=[
  {id:'stand2',n:'2. Bühne',p:80,x:SX,z:SZ[1],ab:[]},
  {id:'empfang',n:'Empfang',p:150,x:-5.0,z:2.0,ab:['stand2']},
  {id:'akku',n:'Akku-Station',p:250,x:-4.5,z:-5.6,ab:['stand2']},
  {id:'tragen',n:'Mehr tragen',p:200,x:-1.1,z:-2.6,ab:['akku']},
  {id:'stand3',n:'3. Bühne',p:450,x:SX,z:SZ[2],ab:['akku','empfang']},
  {id:'mechaniker',n:'Mechaniker',p:700,x:-.9,z:-6.4,ab:['stand3']},
  {id:'buero',n:'Büro',p:350,x:1.45,z:-6.9,ab:['tragen']},
  {s:2,id:'halle',n:'Fatbike-Fabrik',p:1500,x:4.1,z:-7.4,ab:['mechaniker']},
  {s:2,id:'f1',n:'Lackiererei',p:600,x:14.9,z:-4.72,ab:['halle']},
  {s:2,id:'mech2',n:'2. Mechaniker',p:1500,x:-2.6,z:-6.3,ab:['f1']},
  {s:2,id:'rad',n:'Dein Fatbike',p:2000,x:-1.1,z:-2.6,ab:['f1']},
  {s:2,id:'f2',n:'Gabel & Lenker',p:1000,x:18.2,z:-4.72,ab:['f1']},
  {s:2,id:'tragen2',n:'6 Teile tragen',p:1500,x:8.4,z:-.2,ab:['f2']},
  {s:2,id:'f3',n:'Motor-Räder',p:1600,x:21.5,z:-4.72,ab:['f2']},
  {s:2,id:'park',n:'Bikepark',p:4000,x:8.4,z:2.0,ab:['rad','f3']},
  {s:2,id:'lager1',n:'Lagerist',p:2500,x:8.4,z:-3.2,ab:['f3']},
  {s:2,id:'f4',n:'Akkubau',p:2500,x:22.5,z:-.4,w:1.9,ab:['f3']},
  {s:2,id:'tempo',n:'Schneller laufen',p:3000,x:8.4,z:-.2,ab:['f4','tragen2']},
  {s:2,id:'f5',n:'Elektronik',p:3500,x:20.9,z:3.92,ab:['f4']},
  {s:2,id:'lager2',n:'2. Lagerist',p:5000,x:8.4,z:-3.2,ab:['f5','lager1']},
  {s:2,id:'f6',n:'Bremsen & Kette',p:4500,x:17.4,z:3.92,ab:['f5']},
  {s:2,id:'f7',n:'Endkontrolle',p:6000,x:13.9,z:3.92,ab:['f6']},
  {s:2,id:'band',n:'Schnelles Band',p:9000,x:8.4,z:-.2,ab:['f7','tempo']},
  {s:3,id:'laden',n:'Fatbike-Laden',p:15000,x:-4.75,z:2.1,ab:['f7']},
  {s:3,id:'l1',n:'Helme',p:10000,x:-19.3,z:-1.22,ab:['laden']},
  {s:3,id:'p0',n:'Fatbike-Podest',p:12000,x:-9.3,z:-3.0,ab:['laden']},
  {s:3,id:'kass',n:'Kassiererin',p:15000,x:-13.6,z:3.9,ab:['l1']},
  {s:3,id:'l2',n:'Schlösser',p:18000,x:-14.8,z:-5.02,ab:['l1']},
  {s:3,id:'fuell',n:'Auffüller',p:22000,x:-13.6,z:3.9,ab:['kass']},
  {s:3,id:'p1',n:'2. Podest',p:25000,x:-9.3,z:-6.8,ab:['p0','l2']},
  {s:3,id:'l3',n:'Taschen',p:30000,x:-19.3,z:-5.02,ab:['l2']},
  {s:3,id:'fahrer',n:'Überführer',p:35000,x:-13.6,z:3.9,ab:['p1','fuell']},
];
function neuerMech(){const m=F.mechaniker();traeger(m,1);m.nr=mechs.length;m.will='x';m.position.set(-.9-m.nr*1.1,0,-6.2);scene.add(m);mechs.push(m);}
const felder=[];
function feldMalen(f){const x=f.t.userData.x,W=512,H=400,r=f.o.p-Math.floor(gezahlt[f.o.id]||0),a=(gezahlt[f.o.id]||0)/f.o.p;x.clearRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.55)';rr(x,16,16,W-32,H-32,64);x.fill();x.save();rr(x,16,16,W-32,H-32,64);x.clip();x.fillStyle='rgba(60,203,108,.75)';x.fillRect(0,H-16-(H-32)*a,W,H);x.restore();x.setLineDash([46,24]);x.lineWidth=14;x.strokeStyle='#fff';rr(x,16,16,W-32,H-32,64);x.stroke();x.setLineDash([]);
  x.textAlign='center';x.textBaseline='middle';x.fillStyle='#3a3f58';x.font='800 '+(f.o.n.length>14?54:f.o.n.length>10?63:78)+'px '+FONT;x.fillText(f.o.n,W/2,128);x.fillStyle='#22a552';rr(x,W/2-165,190,330,122,61);x.fill();x.drawImage(ICON.geld,W/2-152,200,100,100);x.fillStyle='#fff';x.font='800 88px '+FONT;x.font='800 '+(r>999?74:88)+'px '+FONT;x.fillText(r.toLocaleString('de-DE'),W/2+48,258);f.t.needsUpdate=true;}
let schwenk=null;const BZ={x:1.45,z:-6.95};
function felderPruefen(){const neuF=[];for(const o of PLAN){if(G.frei[o.id]||felder.some(f=>f.o===o)||!o.ab.every(a=>G.frei[a]))continue;const t=leinwand(512,400,()=>{}),m=new THREE.Mesh(new THREE.PlaneGeometry(o.w||2.5,(o.w||2.5)*.78).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.position.set(o.x,.03,o.z);m.rotation.y=YAW*.0;m.renderOrder=2;scene.add(m);const f={o,t,m};felder.push(f);feldMalen(f);pop(m,.5);neuF.push(o);}if(G.zeit>1&&neuF.length)schwenk={x:neuF[0].x,z:neuF[0].z,t:-.9};}
function felderWeiter(dt){for(let i=felder.length-1;i>=0;i--){const f=felder[i],o=f.o,drauf=Math.abs(sp.position.x-o.x)<1.25&&Math.abs(sp.position.z-o.z)<1.0;f.steh=drauf&&!sp.laeuft?(f.steh||0)+dt:0;
    if(f.steh>.25&&G.geld>0){f.rest=(f.rest||0)+Math.max(60,o.p/1.5)*dt;let n=Math.min(Math.floor(f.rest),G.geld,o.p-(gezahlt[o.id]||0));if(n>0){f.rest-=n;G.geld-=n;gezahlt[o.id]=(gezahlt[o.id]||0)+n;if((f.mt=(f.mt||0)-dt)<=0){f.mt=.066;feldMalen(f);}f.ft=(f.ft||0)-dt;if(f.ft<=0){f.ft=.06;klang.zahlen(gezahlt[o.id]/o.p);geldFlug(sp.position.clone().setY(1.2),V(o.x+(Math.random()-.5),.05,o.z+(Math.random()-.5)*.6),.3,null,1);}}
      if(gezahlt[o.id]>=o.p){felder.splice(i,1);scene.remove(f.m);f.t.dispose();G.frei[o.id]=1;frei(o.id,true);sichern();felderPruefen();fortschritt();}}}}
function frei(id,neu){const o=PLAN.find(p=>p.id===id);
  if(id==='stand2')staende[1].auf(neu);if(id==='stand3')staende[2].auf(neu);
  if(id==='empfang'){empF=F.empfang();empF.position.set(EMP.x,0,EMP.z+.35);scene.add(empF);empZone.forEach(m=>m.visible=false);}
  if(id==='akku'){akG=new THREE.Group();akG.position.set(AK.x,0,AK.z);akG.add(D.akkuMaschine());scene.add(akG);kiste(AK.x,AK.z,1.6,2.3);ao(AK.x,AK.z,1.6,2.3);boden(1.9,2.7,.28,'#ffffff',AKZ.x,AKZ.z,.005);boden(1.74,2.54,.24,'#b9f2d6',AKZ.x,AKZ.z,.009);if(neu)pop(akG);}
  if(id==='tragen'){G.kap=Math.max(4,G.kap);if(sp)sp.kap=G.kap;}if(id==='tragen2'){G.kap=6;if(sp)sp.kap=6;}if(id==='buero'){const t=D.schreibtisch();t.position.set(1.45,0,-8.5);scene.add(t);kiste(1.45,-8.5,2.1,.9);ao(1.45,-8.5,2.0,.85);boden(2.2,1.3,.26,'#ffffff',BZ.x,BZ.z,.005);boden(2.04,1.14,.22,'#cdbbff',BZ.x,BZ.z,.009);if(neu)pop(t);}if(id==='tempo')G.lauf=6.6;if(id==='band')FB.tempo=2;if(id==='mech2')neuerMech();
  if(id==='halle'){scene.remove(wiese,tor);kisten.splice(kisten.indexOf(torK),1);FB.auf(neu);LICHT.uRaum.value.y=HX1;if(neu)konfetti(8,1,-7,70);}
  if(/^f\d$/.test(id))FB.station(+id[1],neu);if(id.startsWith('lager')){FB.lagerist();const l=FB.lager.at(-1);laeufer(l,weg,()=>3.1*fak('helfer'));}
  if(id==='rad'){rad=new D.Rad(G.look.rad);rad.visible=false;scene.add(rad);$('#radk').hidden=false;}
  if(id==='park'){boden(2.3,1.9,.3,'#ffffff',PARKZ.x,PARKZ.z,.005);boden(2.14,1.74,.26,'#a7e36a',PARKZ.x,PARKZ.z,.009);const t=leinwand(512,420,()=>{}),m=new THREE.Mesh(new THREE.PlaneGeometry(2.05,1.68).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.position.set(PARKZ.x,.03,PARKZ.z);m.renderOrder=2;scene.add(m);parkT=t;parkMalen();}
  if(id==='laden'){scene.remove(linksAlt);LA.auf(neu);LICHT.uRaum.value.x=LX0;}if(/^l\d$/.test(id))LA.regal(+id[1],neu);if(/^p\d$/.test(id))LA.podest(+id[1],neu);if(['kass','fuell','fahrer'].includes(id))LA.team(id);
  if(id==='mechaniker')neuerMech();
  if(neu)vib([25,40,45]);if(neu&&!/^(stand|f\d|halle|laden|l\d|p\d)/.test(id)){konfetti(o.x,1,o.z,60);klang.fanfare();}
  if(neu){const n={stand2:'2. Hebebühne offen!',stand3:'3. Hebebühne offen!',empfang:'Der Empfang läuft jetzt allein!',akku:'Neu: Akkus für Fatbikes!',tragen:'Du trägst jetzt 4 Teile!',mechaniker:'Werkstatt komplett! Jetzt kannst du die Fabrik kaufen.',halle:'Deine Fatbike-Fabrik! Bring Rohre zum Rahmenbau.',f1:'Lackiererei läuft!',f2:'Gabel & Lenker laufen!',f3:'Motor-Räder laufen!',f4:'Dein eigener Akkubau!',f5:'Elektronik läuft!',f6:'Bremsen & Kette laufen!',f7:'Jetzt baust du fertige Fatbikes!',buero:'Dein Büro! Hier verbesserst du alles.',mech2:'2 Mechaniker in der Werkstatt!',tragen2:'Du trägst jetzt 6 Teile!',lager1:'Ein Lagerist füllt Material nach!',lager2:'Noch ein Lagerist!',tempo:'Du läufst jetzt schneller!',band:'Das Band läuft doppelt so schnell!',rad:'Dein eigenes Fatbike! Lauf los, dann fährst du.',park:'Der Bikepark ist offen! Stell dich aufs Feld.',laden:'Dein eigener Laden! Füll das Regal auf.',l1:'Jetzt verkaufst du Helme!',l2:'Jetzt verkaufst du Schlösser!',l3:'Jetzt verkaufst du Taschen!',p0:'Podest offen! Hol ein fertiges Rad aus der Fabrik.',p1:'Platz für ein zweites Fatbike!',kass:'Die Kasse läuft jetzt allein!',fuell:'Die Regale füllen sich jetzt von selbst!',fahrer:'Fertige Räder kommen jetzt allein in den Laden!'}[id];meldung(n);}}
function meldung(t){const e=$('#meldung');e.textContent=t;e.classList.remove('an');void e.offsetWidth;e.classList.add('an');}
function fortschritt(){const st=!G.frei.mechaniker?1:PLAN.some(p=>p.s===2&&!G.frei[p.id])?2:3,l=PLAN.filter(p=>(p.s||1)===st),n=l.filter(p=>G.frei[p.id]).length;$('#stufe span').textContent=st;$('#balken i').style.width=n/l.length*100+'%';$('#balken b').textContent=n+' / '+l.length;if(st===3&&n===l.length&&!G.ende){G.ende=1;spaeter(3,()=>meldung('Alles ausgebaut! Glückwunsch, Chef!'));}}

// ---------- Auftraege
const AUF=[['rep',2,40],['rep',4,60],['rep',6,90],['akk',3,120],['rep',10,150],['gold',1,150],['akk',6,200],['rep',15,250]];
const ATXT={rep:n=>'Repariere '+n+(n>1?' Fatbikes':' Fatbike'),akk:n=>'Tausche '+n+' Akkus',gold:n=>n>1?'Bediene '+n+' Goldkunden':'Bediene einen Goldkunden',fab:n=>'Verkaufe '+n+(G.frei.f7?' Fatbikes':' Teile')+' aus der Fabrik',mat:n=>'Trage '+n+' Teile an ihren Platz',lad:n=>'Verkaufe '+n+' Sachen im Laden',park:n=>'Sammle '+n+' Münzen im Bikepark'},AICON={rep:'rad',akk:'akku',gold:'stern',fab:'motorrad',mat:'rohr',lad:'tasche',park:'muenze'};
function auftragNeu(i){let a=AUF[i];if(!a||(a[0]==='akk'&&!G.frei.akku)){const L=G.frei.laden?['lad','fab','rep',G.frei.park?'park':'mat','lad','gold','mat']:G.frei.halle?['fab','mat','rep',G.frei.park?'park':'fab','gold','mat']:G.frei.akku?['rep','akk','gold','rep']:['rep'],t=L[i%L.length],g=Math.min(3,1+(i/10|0)*.5),st=FB.an.length||1;
    a=t==='lad'?['lad',Math.round(12*g),Math.round(12*g*70*fak('laden')/10)*10]:t==='park'?['park',Math.round(40*g),Math.round(40*g*PK.wert()*.6/10)*10]:t==='rep'?['rep',Math.round(8*g),Math.round(160*g*fak('lohn')/10)*10]:t==='akk'?['akk',Math.round(5*g),Math.round(200*g*fak('lohn')/10)*10]:t==='gold'?['gold',Math.round(1*g),Math.round(300*g*fak('lohn')/10)*10]:t==='fab'?['fab',Math.round(6*g),Math.round(6*g*25*st*fak('fab')/10)*10]:['mat',Math.round(20*g),Math.round(20*g*6*st*fak('fab')/10)*10];}
  G.auf={i,t:a[0],n:a[1],p:a[2],s:G[a[0]]};aufK='';}
let tausch=0;function auftragZeigen(){if(Date.now()-tausch<3400&&G[G.auf.t]-G.auf.s<G.auf.n)return;const a=G.auf,d=Math.min(a.n,G[a.t]-a.s),fertig=d>=a.n,k=[a.i,d,a.p].join();if(k===aufK)return;const war=aufK;aufK=k;const e=$('#auftrag');e.classList.toggle('fertig',fertig);$('#auftrag img').src=iconUrl(AICON[a.t]);$('#auftrag b').textContent=fertig?'Geschafft! Hier tippen':ATXT[a.t](a.n);$('#auftrag i').style.width=d/a.n*100+'%';$('#auftrag small').textContent=fertig?'+'+a.p.toLocaleString('de-DE')+' €':d+' / '+a.n;if(fertig&&war&&war!=='y'){klang.glocke();vib(20);}}
$('#auftrag').addEventListener('click',()=>{const a=G.auf;if(!a)return;if(G[a.t]-a.s<a.n){if(Date.now()-tausch<3500){tausch=0;auftragNeu(a.i+1);klang.plopp(1.1);auftragZeigen();sichern();}else{tausch=Date.now();$('#auftrag b').textContent='Tauschen? Nochmal tippen';aufK='x';setTimeout(()=>{aufK='y';},3400);klang.plopp(.9);}return;}G.geld+=a.p;zahl('+'+a.p.toLocaleString('de-DE')+' €',sp.position.x,2.7,sp.position.z,'#1fae57');for(let i=0;i<12;i++)spaeter(i*.04,()=>{klang.geld();geldFlug(sp.position.clone().add(V((Math.random()-.5)*3,4.5,(Math.random()-.5)*3)),o=>o.copy(sp.position).setY(1.1),.4,null,.4);});konfetti(sp.position.x,1.4,sp.position.z,30);klang.fertig();vib(30);auftragNeu(a.i+1);auftragZeigen();sichern();});
// ---------- Buero: Verbesserungen kaufen
let bueAuf=false,bueZu=false,reiter='verb';let aufK='';
function bueMalen(){for(const b of document.querySelectorAll('#reiter button'))b.setAttribute('aria-pressed',b.dataset.r===reiter);if(reiter==='look')return lookMalen();if(reiter==='ein')return einMalen();const l=$('#liste');l.textContent='';for(const k in BUE){const b=BUE[k],st=G.bue[k]||0,zu=b.ab&&!G.frei[b.ab],voll=st>=10,p=buePreis(k),z=document.createElement('div');z.className='posten';const im=document.createElement('img');im.src=iconUrl(b.i);im.alt='';const m=document.createElement('div'),h=document.createElement('b'),t=document.createElement('small'),pk=document.createElement('span');h.textContent=b.n;t.textContent=zu?(b.ab==='laden'?'Erst den Laden kaufen':'Erst die Fabrik kaufen'):(b.t(st)+(voll?'':' → '+b.t(st+1).replace(/[^\d+ %]/g,'').trim())).replace(/ %/g,'\u00a0%').replace('→ ','→\u00a0');pk.className='punkte';for(let i=0;i<10;i++){const e=document.createElement('i');if(i<st)e.className='an';pk.append(e);}m.append(h,t,pk);
    const q=document.createElement('button');q.textContent=voll?'Voll':zu?'–':p.toLocaleString('de-DE')+' €';q.className=!voll&&!zu&&G.geld>=p?'gut':'';q.setAttribute('aria-label',b.n+' verbessern');q.addEventListener('click',()=>{if(voll||zu)return;if(G.geld<p){z.classList.remove('nein');void z.offsetWidth;z.classList.add('nein');return;}G.geld-=p;G.bue[k]=st+1;klang.fertig();vib(25);konfetti(1.45,1.3,-8.0,26);sichern();bueMalen();});z.append(im,m,q);l.append(z);}}
function bueroWeiter(dt){if(!G.frei.buero)return;const da=Math.abs(sp.position.x-BZ.x)<1.15&&Math.abs(sp.position.z-BZ.z)<.75;if(!da||sp.laeuft){bueZu=da&&bueZu&&!sp.laeuft;sp.bt=0;if(bueAuf){bueAuf=false;$('#buero').classList.remove('an');}return;}
  sp.bt=(sp.bt||0)+dt;if(sp.bt>.25&&!bueAuf&&!bueZu){bueAuf=true;bueMalen();$('#buero').classList.add('an');klang.plopp(1.1);}if(bueAuf)sp.rotation.y=angLerp(sp.rotation.y,YAW,1-Math.exp(-dt*9));}
// ---------- Stosszeit: 40 Sekunden doppelter Lohn
let rushIn=170;function rushWeiter(dt){const e=$('#rush');if(G.rush>0){G.rush-=dt;e.hidden=G.rush<=0;e.textContent='Stoßzeit ×2   '+Math.ceil(Math.max(0,G.rush))+' s';return;}if(G.rep<20||PK.an)return;if((rushIn-=dt)<=0){rushIn=210+Math.random()*90;G.rush=40;e.hidden=false;meldung('Stoßzeit! 40 Sekunden doppelter Lohn!');klang.fanfare();vib([40,60,40]);}}
// ---------- Bikepark: Feld, Uhr, Ergebnis
const PARKZ={x:8.4,z:2.0},PAUSE=180;let parkT=null,parkS='',parkZu=false,rad=null;
const parkRest=()=>Math.max(0,Math.ceil(PAUSE-(Date.now()-G.parkZeit)/1000));
function parkMalen(){const r=parkRest(),s=r?Math.floor(r/60)+':'+String(r%60).padStart(2,'0'):'Los!';if(s===parkS||!parkT)return;parkS=s;const x=parkT.userData.x;x.clearRect(0,0,512,420);x.textAlign='center';x.textBaseline='middle';x.drawImage(ICON.rad,166,10,180,180);x.fillStyle='#2f5a1c';x.font='800 82px '+FONT;x.fillText('Bikepark',256,214);x.fillStyle=r?'#7f8a73':'#1fae57';rr(x,126,268,260,112,56);x.fill();x.fillStyle='#fff';x.font='800 84px '+FONT;x.fillText(s,256,330);parkT.needsUpdate=true;}
function parkFeld(dt){if(!G.frei.park||PK.geht||sp.liefert)return;if((parkFeld.t=(parkFeld.t||0)-dt)<=0){parkFeld.t=.5;parkMalen();}const da=Math.abs(sp.position.x-PARKZ.x)<1.15&&Math.abs(sp.position.z-PARKZ.z)<.95;if(!da||sp.laeuft){if(!da)parkZu=false;sp.pt=0;return;}sp.pt=(sp.pt||0)+dt;if(sp.pt>.45&&!parkZu&&!parkRest()&&$('#parkauf').hidden){parkZu=true;$('#parkauf p').textContent='45 Sekunden Zeit! Sammle Münzen, spring über die Hügel und schnapp dir die Diamanten.'+(G.rek?' Dein Rekord: '+G.rek+' Münzen.':'');$('#parkauf').hidden=false;klang.plopp(1.1);}}
$('#parklos').addEventListener('click',()=>{$('#parkauf').hidden=true;klang.start();PK.start();});$('#parknein').addEventListener('click',()=>{$('#parkauf').hidden=true;});
function blende(f){const e=$('#blende');e.classList.add('an');setTimeout(()=>{f();e.classList.remove('an');},340);}
function parkUi(p){const u=$('#parkui');u.hidden=!p;$('#auftrag').hidden=!!p;$('#knoepfe').hidden=!!p;if(!p)return;const s=p.vor>0?'Achtung …':Math.ceil(Math.max(0,p.t))+' s';if(u.dataset.s!==s){u.dataset.s=s;$('#parkui b').textContent=s;u.classList.toggle('knapp',p.vor<=0&&p.t<10);}if(u.dataset.n!==''+p.n){u.dataset.n=p.n;$('#parkui span').textContent=p.n;}}
function parkFertig(n,g,rek){$('#ergebnis h2').textContent=rek?'Neuer Rekord!':'Gut gefahren!';$('#ergebnis p').textContent=n+(n===1?' Münze':' Münzen')+' gesammelt. Das sind '+g.toLocaleString('de-DE')+' €.';$('#ergebnis').hidden=false;if(rek)klang.fanfare();else klang.fertig();G.geld+=g;sichern();$('#ergebnis button').onclick=()=>{$('#ergebnis').hidden=true;konfetti(sp.position.x,1.5,sp.position.z,50);klang.spiel('kasse');};}

for(const b of document.querySelectorAll('#reiter button'))b.addEventListener('click',()=>{reiter=b.dataset.r;klang.plopp(1.2);bueMalen();$('#liste').scrollTop=0;});
// Aussehen: Outfit, Frisur, Farben
let lookIcons=false;const RADFARBE=['#f0372a','#1f73f5','#12b886','#ffae00','#7c3cf2','#ff4f9a','#2b2f3a','#f4f4f8'];
function lookSetzen(a){Object.assign(G.look,a);sp.setze(F.aussehen(G.look));if(a.rad&&rad)rad.setzeFarbe(a.rad);klang.plopp(1.15);konfetti(sp.position.x,1.6,sp.position.z,10,.6);sichern();bueMalen();}
function lookMalen(){if(!lookIcons){lookIcons=true;iconMaler(mach=>F.OUTFIT.forEach((o,i)=>{const f=F.spieler({o:i}),g=new THREE.Group();f.position.y=-1.55;g.add(f);f.update(.3);mach('o'+i,g,.12,-.35,1.62);}));}
  const l=$('#liste'),L=G.look,t=(s)=>{const h=document.createElement('h3');h.textContent=s;l.append(h);},reihe=c=>{const d=document.createElement('div');d.className=c;l.append(d);return d;};l.textContent='';
  t('Outfit');const r=reihe('outfits');F.OUTFIT.forEach((o,i)=>{const hat=L.own.includes(i),b=document.createElement('button'),im=document.createElement('img'),n=document.createElement('b'),p=document.createElement('small');im.src=iconUrl('o'+i);im.alt='';n.textContent=o.n;p.textContent=L.o===i?'Angezogen':hat?'Anziehen':o.p.toLocaleString('de-DE')+' €';b.setAttribute('aria-pressed',L.o===i);b.className=hat?'hat':G.geld>=o.p?'gut':'';b.append(im,n,p);b.addEventListener('click',()=>{if(!hat){if(G.geld<o.p){b.classList.remove('nein');void b.offsetWidth;b.classList.add('nein');return;}G.geld-=o.p;L.own.push(i);klang.fanfare();vib(25);}lookSetzen({o:i});});r.append(b);});
  t('Frisur');const f=reihe('chips');for(const[k,n]of F.FRISUR){const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',L.h===k);b.addEventListener('click',()=>lookSetzen({h:k}));f.append(b);}
  const farben=(s,F_,k,d)=>{t(s);const c=reihe('farben');for(const x of F_){const b=document.createElement('button');b.style.background=x;b.setAttribute('aria-label',s+' '+(F_.indexOf(x)+1));b.setAttribute('aria-pressed',(L[k]||d)===x);b.addEventListener('click',()=>lookSetzen({[k]:x}));c.append(b);}};
  farben('Haarfarbe',F.HAARF,'hf',F.HAARF[0]);farben('Hautfarbe',F.HAUTF,'ht',F.HAUTF[1]);if(G.frei.rad)farben('Farbe deines Fatbikes',RADFARBE,'rad',RADFARBE[0]);}
// Einrichten: Boeden und Waende je Raum, Deko fuer die Werkstatt
let einRaum='w',dekoIcons=false;const RAUM={w:['Werkstatt',null],f:['Fabrik','halle'],l:['Laden','laden']};
function kaufKachel(r,o,bild,hat,an,tun,preis){const b=document.createElement('button'),n=document.createElement('b'),p=document.createElement('small');b.append(bild);n.textContent=o.n;p.textContent=an?tun[1]:hat?tun[0]:preis.toLocaleString('de-DE')+' €';b.setAttribute('aria-pressed',an);b.className=hat?'hat':G.geld>=preis?'gut':'';b.append(n,p);r.append(b);return b;}
const nein=b=>{b.classList.remove('nein');void b.offsetWidth;b.classList.add('nein');};
function einMalen(){if(!dekoIcons){dekoIcons=true;iconMaler(mach=>{for(const d of DEKO){const o=EW.muster(d.id),b=new THREE.Box3().setFromObject(o),c=b.getCenter(V(0,0,0)),m=b.getSize(V(0,0,0));o.position.sub(c);if(d.id==='kaffee')o.rotation.y=0;const h=new THREE.Group();h.add(o);o.position.copy(d.id==='kaffee'?V(0,-.75,0):o.position);const q={teppich:[1.15,0,2.8],hund:[.22,-.55,1],wimpel:[.1,-.2,1.9],blumen:[.45,-.4,1.3],lichter:[.15,-.2,1.85]}[d.id]||[.2,-.4,Math.max(m.x,m.y)];mach('d_'+d.id,h,q[0],q[1],d.id==='hund'?2.7:3.15/q[2]);}});}
  const l=$('#liste'),E=G.ein,oben=l.scrollTop;l.textContent='';const t=s=>{const h=document.createElement('h3');h.textContent=s;l.append(h);},reihe=c=>{const d=document.createElement('div');d.className=c;l.append(d);return d;};
  t('Deko für die Werkstatt');const w=document.createElement('p');w.className='wohl';w.textContent=EW.anzahl()?'Deine Kunden fühlen sich wohl: +'+Math.round(wohl()*100)+' % Einnahmen überall.':'Jedes Stück bringt dir 2 % mehr Einnahmen.';l.append(w);
  const r=reihe('outfits');for(const d of DEKO){const hat=!!E.d[d.id],im=document.createElement('img');im.src=iconUrl('d_'+d.id);im.alt='';const b=kaufKachel(r,d,im,hat,hat,['','Steht da'],d.p);b.addEventListener('click',()=>{if(hat){const q=EW.da[d.id];schwenk={x:q.x,z:q.z,t:-.1};return;}if(G.geld<d.p)return nein(b);G.geld-=d.p;E.d[d.id]=1;const q=EW.deko(d.id,true);klang.fanfare();vib(25);konfetti(q.x,1.5,q.z-.8,50);schwenk={x:q.x,z:q.z,t:-.1};sichern();einMalen();});}
  const offen=Object.keys(RAUM).filter(k=>!RAUM[k][1]||G.frei[RAUM[k][1]]);if(!offen.includes(einRaum))einRaum='w';if(offen.length>1){t('Raum gestalten');const c=reihe('chips');for(const k of offen){const b=document.createElement('button');b.textContent=RAUM[k][0];b.setAttribute('aria-pressed',k===einRaum);b.addEventListener('click',()=>{einRaum=k;klang.plopp(1.1);einMalen();});c.append(b);}}
  const teil=(titel,L,own,akt,setz,bild)=>{t(titel);const r=reihe('outfits');L.forEach((o,i)=>{const hat=E[own].includes(i),an=E[akt][einRaum]===i,b=kaufKachel(r,o,bild(o,i),hat,an,['Nehmen','Gewählt'],o.p);b.addEventListener('click',()=>{if(!hat){if(G.geld<o.p)return nein(b);G.geld-=o.p;E[own].push(i);klang.fanfare();vib(25);}else klang.plopp(1.15);setz(einRaum,i);const z={w:[-.5,-5],f:[13,-3.4],l:[-14,-2]}[einRaum];if(einRaum!=='w')schwenk={x:z[0],z:z[1],t:-.1};sichern();einMalen();});});};
  teil('Boden',BOEDEN,'hb','b',EW.setBoden,(o,i)=>{const c=document.createElement('canvas');c.className='probe';c.width=120;c.height=84;const q=EW.bild(i),f=Math.min(q.width,q.height*1.42);c.getContext('2d').drawImage(q,0,0,f,f/1.42,0,0,120,84);return c;});
  teil('Wandfarbe',WAENDE,'hw','w',EW.setWand,o=>{const c=document.createElement('i');c.className='probe';c.style.background=o.c;return c;});l.scrollTop=oben;}
$('#bzu').addEventListener('click',()=>{bueAuf=false;bueZu=true;$('#buero').classList.remove('an');});
// ---------- Einnahmen, waehrend das Spiel zu war (hoechstens 60 Minuten)
function rueckkehr(){const min=Math.min(60,(Date.now()-(G.weg_seit||Date.now()))/60000);if(min<3||!mechs.length)return;const g=Math.round(min*(mechs.length*40*fak('lohn')+FB.lager.length*60*fak('fab')*FB.an.length/8+(LA.kass?LA.an.length*60*fak('laden'):0))/10)*10;if(g<=0)return;$('#wieder p').textContent='Dein Team hat in der Pause weitergearbeitet und '+g.toLocaleString('de-DE')+' € verdient.';$('#wieder').hidden=false;$('#holen').onclick=()=>{$('#wieder').hidden=true;G.geld+=g;klang.start();klang.fertig();konfetti(sp.position.x,1.4,sp.position.z,40);sichern();};G.offen=g;}
// ---------- Mechaniker denkt selbst
function laufZu(f,x,z,v,dt){const dx=x-f.position.x,dz=z-f.position.z,d=Math.hypot(dx,dz);if(d<.12)return true;const s=Math.min(d,v*dt);f.position.x+=dx/d*s;f.position.z+=dz/d*s;f.rotation.y=angLerp(f.rotation.y,Math.atan2(dx,dz),1-Math.exp(-dt*10));f.geht=v;return false;}
function mechWeiter(m,dt){m.geht=0;const MT=2.7*fak('helfer');const hat=m.stapel[0]?.userData.t;
  if(!m.job||!m.job.kunde||(m.job.fort===0&&m.job.braucht.length&&hat&&!m.job.braucht.includes(hat)))m.job=null;
  if(!m.job){const passt=staende.some(s=>s.offen&&s.kunde&&s.da&&(!s.braucht.length||s.braucht.includes(hat)));if(hat&&!passt&&staende.some(s=>s.da&&s.kunde)&&!m.unterwegs){gib(m,hat,hat==='akku'?V(AK.x+.4,1.1,AK.z):V(REG.x+.2,1.3,REG.z));return m.update(dt);}m.job=staende.filter(s=>s.offen&&s.kunde&&s.da&&!mechs.some(o=>o!==m&&o.job===s)&&(!hat||s.braucht.includes(hat))&&(!s.braucht.length||s.braucht.some(t=>t==='reifen'||akkus.length))).sort((a,b)=>(a.nah(sp.position)?1:0)-(b.nah(sp.position)?1:0))[0]||null;m.wp=0;}
  m.arb=false;
  if(m.job){const s=m.job;const t=s.braucht[0];if(s.braucht.length&&!hat&&!m.unterwegs){m.will=t;const z=t==='akku'?AKZ:REGZ;if(Math.abs(m.position.x-z.x)>.4&&Math.abs(m.position.z-z.z)>1.2)laufZu(m,-.6,z.z,MT,dt);else if(laufZu(m,z.x,z.z,MT,dt)){m.rotation.y=angLerp(m.rotation.y,-Math.PI/2,.2);lager(m,dt);}}
    else{const zx=s.x+.2,zz=s.z-1.1;if(m.position.x<.2&&Math.abs(m.position.z-zz)>.25)laufZu(m,-.6+(m.position.x>-.5?.0:0),Math.abs(m.position.x+.6)<.3?zz:m.position.z,MT,dt);else if(laufZu(m,zx,zz,MT,dt)){m.rotation.y=angLerp(m.rotation.y,0,1-Math.exp(-dt*12));m.arb=s.arbeiter(m,dt)&&!s.braucht.length;}}}
  else laufZu(m,-.9-m.nr*1.1,-6.0,2.2,dt)&&(m.rotation.y=angLerp(m.rotation.y,YAW,.1));
  m.play(m.geht?'Walking_A':m.arb?'1H_Melee_Attack_Chop':'Idle',.15,m.geht?m.geht/1.7:m.arb?1.5:1);stapelWeiter(m,dt,m.geht);m.update(dt);}

// ---------- Steuerung
const joy={an:false,x:0,y:0,ox:0,oy:0,id:null};const tast={};
const el=$('#spiel'),jo=$('#joy'),kn_=$('#joy i');
function jz(){jo.style.transform=`translate(${joy.ox}px,${joy.oy}px)`;kn_.style.transform=`translate(${joy.x*44}px,${joy.y*44}px)`;jo.style.opacity=joy.an?1:0;}
el.addEventListener('pointerdown',e=>{if(joy.an)return;klang.start();joy.an=true;joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=0;try{el.setPointerCapture(e.pointerId);}catch(_){}$('#start').classList.add('weg');jz();e.preventDefault();});
el.addEventListener('pointermove',e=>{if(!joy.an||e.pointerId!==joy.id)return;let x=(e.clientX-joy.ox)/44,y=(e.clientY-joy.oy)/44;const l=Math.hypot(x,y);if(l>1.5){joy.ox+=(x-x/l*1.5)*44;joy.oy+=(y-y/l*1.5)*44;}if(l>1){x/=l;y/=l;}joy.x=x;joy.y=y;jz();});
const los=e=>{if(e.pointerId!==joy.id)return;joy.an=false;joy.x=joy.y=0;jz();};el.addEventListener('pointerup',los);el.addEventListener('pointercancel',los);
addEventListener('keydown',e=>{tast[e.code]=1;klang.start();if(/Arrow|Key[WASD]/.test(e.code))$('#start').classList.add('weg');});addEventListener('keyup',e=>{tast[e.code]=0;});addEventListener('blur',()=>{for(const k in tast)tast[k]=0;joy.an=false;joy.x=joy.y=0;jz();});
const knopf=(id,k)=>{const e=$(id),z=()=>{e.setAttribute('aria-pressed',G[k]);e.querySelector('b').textContent=G[k]?'An':'Aus';};z();e.addEventListener('click',()=>{G[k]=!G[k];z();klang.start();sichern();});};knopf('#ton','ton');knopf('#musik','musik');knopf('#vib','vib');knopf('#radk','radan');knopf('#tagk','tag');knopf('#fpsk','fps');if(!navigator.vibrate)$('#vib').hidden=true;
// Knopf zum Installieren erscheint nur, wenn der Browser es anbietet
let inst=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;$('#install').hidden=false;});addEventListener('appinstalled',()=>{$('#install').hidden=true;});$('#install').addEventListener('click',()=>{if(inst){inst.prompt();inst=null;$('#install').hidden=true;}});
$('#menue').addEventListener('click',()=>{$('#frage').hidden=false;$('#wahl').hidden=false;$('#sicher').hidden=true;});$('#zu').addEventListener('click',()=>{$('#frage').hidden=true;});$('#neu').addEventListener('click',()=>{$('#wahl').hidden=true;$('#sicher').hidden=false;});$('#nein').addEventListener('click',()=>{$('#frage').hidden=true;});$('#ja').addEventListener('click',()=>{G.weg=1;try{localStorage.removeItem(SPEICHER);}catch(e){}location.reload();});

// ---------- Spieler
let sp,lrad;const vel=V(0,0,0);
function spielerWeiter(dt){let x=joy.x,y=joy.y;if(tast.KeyA||tast.ArrowLeft)x-=1;if(tast.KeyD||tast.ArrowRight)x+=1;if(tast.KeyW||tast.ArrowUp)y-=1;if(tast.KeyS||tast.ArrowDown)y+=1;let l=Math.hypot(x,y);if(l>1){x/=l;y/=l;l=1;}if(l<.12){x=y=l=0;}
  const c=Math.cos(YAW),s=Math.sin(YAW),wx=x*c+y*s,wz=-x*s+y*c,fz=sp.liefert||(rad&&G.radan&&sp.fz>.4),V_=G.lauf*(fz?1.45:1);sp.fz=l>0?(sp.fz||0)+dt:0;vel.x=lerp(vel.x,wx*V_,1-Math.exp(-dt*14));vel.z=lerp(vel.z,wz*V_,1-Math.exp(-dt*14));const v=vel.length();sp.laeuft=l>0;
  if(l>0)sp.rotation.y=angLerp(sp.rotation.y,Math.atan2(wx,wz),1-Math.exp(-dt*14));sp.position.addScaledVector(vel,dt);schieb(sp.position,.36,vel.x,vel.z,dt);
  let arb=false;if(l===0){for(const st of staende)if(st.offen&&st.kunde&&st.da&&st.nah(sp.position)){const hat=st.arbeiter(sp,dt);arb=hat&&!st.braucht.length&&!st.einbau;if(arb)sp.rotation.y=angLerp(sp.rotation.y,Math.atan2(clamp(st.x-sp.position.x,-.5,.5),st.z-sp.position.z),1-Math.exp(-dt*12));break;}}
  else for(const st of staende)if(st.offen&&st.kunde&&st.da&&st.braucht.length&&st.nah(sp.position))st.arbeiter(sp,dt);
  if(FB.offen)for(const a of FB.an)if(FB.beiStation(sp.position,a)){if((sp.gt=(sp.gt||0)-dt)<=0&&sp.stapel.some(o=>o.userData.t===a.q.w)){sp.gt=.13;FB.geben(sp,a);}if(a.hilft&&!sp.stapel.length){arb=true;sp.rotation.y=angLerp(sp.rotation.y,Math.atan2(a.q.x-sp.position.x,a.q.z-sp.position.z),1-Math.exp(-dt*12));}}
  LA.spieler(sp,dt);
  lager(sp,dt);if(!arb&&l===0&&empRing.visible&&!G.frei.empfang)sp.rotation.y=angLerp(sp.rotation.y,0,1-Math.exp(-dt*12));
  const r=sp.liefert?(lrad.farbe!==sp.liefert&&lrad.setzeFarbe(sp.liefert),lrad):rad,faehrt=sp.liefert||(rad&&G.radan&&sp.fz>.4&&l>0);
  if(faehrt){if(rad&&rad!==r)rad.visible=false;reite(sp,r,dt,v);sp.sitzt=1;if(sp.ab>0)r.scale.setScalar(1);sp.ab=0;if(!sp.warSitz){sp.warSitz=1;r.scale.setScalar(.6);pop(r,.22);klang.plopp(.7);}}
  else{if(sp.sitzt){sp.sitzt=0;sp.warSitz=0;absteigen(sp);sp.ab=.16;}lrad.visible=false;if(sp.ab>0&&rad){sp.ab-=dt;rad.scale.setScalar(Math.max(.01,sp.ab/.16));if(sp.ab<=0)rad.visible=false;}sp.pose=sp.stapel.length||sp.unterwegs?'tragen':null;}
  sp.halter.position.lerp(tv.set(0,faehrt?.16:0,faehrt?-1.5:0),1-Math.exp(-dt*16));
  if(faehrt);else if(v>3)sp.play('Running_A',.14,v/4.2);else if(v>.35)sp.play('Walking_A',.14,Math.max(.7,v/1.7));else if(arb)sp.play('1H_Melee_Attack_Chop',.12,1.6);else sp.play('Idle',.2);
  if(v>3.6&&(sp.st=(sp.st||0)-dt)<=0){sp.st=.15;funken(sp.position.x,.1,sp.position.z,2,'#fff4e0',.7,-.3,.075,.42);}
  schl.visible=arb&&!faehrt;stapelWeiter(sp,dt,faehrt?0:v);sp.update(dt);}
// Schraubenschluessel in der Hand
const schl=(()=>{const k=new Kit();k.rod([0,-.1,0],[0,.42,0],.035,'#dfe5ee');k.add(new THREE.TorusGeometry(.085,.036,8,14,Math.PI*1.45),'#dfe5ee',0,.5,0,0,0,-.95);return k.mesh();})();

// ---------- Wegweiser
const pfeil=(()=>{const f=(q,z,c)=>{const h=new THREE.Shape();[[0,-.62],[.58,.02],[.25,.02],[.25,.62],[-.25,.62],[-.25,.02],[-.58,.02]].forEach(([x,y],i)=>{const X=x*q+(q>1?Math.sign(x)*.02:0),Y=y*q;i?h.lineTo(X,Y):h.moveTo(X,Y);});const g=new THREE.ExtrudeGeometry(h,{depth:.1,bevelEnabled:true,bevelSize:.07,bevelThickness:.05,bevelSegments:3});g.translate(0,0,z);return new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,toneMapped:false}));};const g=new THREE.Group(),i=new THREE.Group();i.add(f(1.16,-.12,'#ffffff'),f(1,0,'#ffb300'));i.rotation.x=-.55;g.add(i);g.rotation.y=YAW;g.traverse(o=>o.castShadow=true);return g;})();
const zeig=new THREE.Mesh((()=>{const s=new THREE.Shape();s.moveTo(0,.42);s.lineTo(.4,-.2);s.lineTo(0,-.03);s.lineTo(-.4,-.2);const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);g.rotateY(Math.PI);return g;})(),new THREE.MeshBasicMaterial({color:'#ffb300',toneMapped:false}));
function ziel(){const traegt=t=>sp.stapel.some(o=>o.userData.t===t);
  if(sp.liefert||(LA.offen&&sp.position.x<-X-.2)){const z=LA.ziel(sp,traegt);if(z||sp.liefert)return z;}
  if(!(FB.offen&&sp.position.x>X)&&!(LA.offen&&sp.position.x<-X-.2))for(const s of staende)if(s.offen&&s.da&&s.kunde&&(!s.braucht.length||s.braucht.some(traegt))&&!mechs.some(m=>m.job===s))return s.nah(sp.position)&&!s.braucht.length?null:[s.x-.0,s.z+1.15,0];
  const f=felder.filter(f=>G.geld>=f.o.p-(gezahlt[f.o.id]||0)).sort((a,b)=>a.o.p-b.o.p)[0];if(f)return[f.o.x,f.o.z,0];
  if(LA.pick&&LA.pick.da&&!LA.fahrer&&sp.position.x>X)return[8.3,6.75,.4];if(LA.offen&&sp.position.x<-X-.2)return null;
  const k=(FB.offen&&sp.position.x>X?[]:staende).filter(s=>s.kasse.n>=6).sort((a,b)=>b.kasse.n-a.kasse.n)[0];if(k)return[k.kasse.p.x,k.kasse.p.z,.2];
  if(FB.offen&&sp.position.x>X-2){const f=FB.an.find(a=>a.n+a.unter<FB.voll-1&&traegt(a.q.w));if(f)return FB.beiStation(sp.position,f)?null:[f.q.pad.x,f.q.pad.z,0];if(FB.kasse.n>=8)return[FB.kasse.p.x,FB.kasse.p.z,.2];
    const l=FB.an.filter(a=>a.n+a.unter<(FB.lager.length?1:2)&&!FB.lager.some(o=>o.st===a)).sort((a,b)=>a.n-b.n)[0];if(l){const o=LAGERORT[l.q.w];return inZone(sp.position,o,1.1,.6)&&sp.stapel.length+sp.unterwegs<sp.kap?null:[o.x,o.z,0];}return null;}
  if(G.rep>9)return null;
  if(!G.frei.empfang&&schlange[0]?.da&&staende.some(s=>s.offen&&!s.kunde))return empRing.visible?null:[EMP.x,EMP.z,0];
  for(const s of staende)if(s.offen&&s.da&&s.braucht.length){const t=s.braucht[0];return t==='akku'?[AKZ.x,AKZ.z,0]:[REGZ.x,REGZ.z,0];}
  return null;}
function wegweiser(dt){const z=ziel();pfeil.visible=zeig.visible=!!z;if(!z)return;pfeil.position.set(z[0],1.35+Math.abs(Math.sin(G.zeit*4))*.4+z[2],z[1]);const dx=z[0]-sp.position.x,dz=z[1]-sp.position.z,d=Math.hypot(dx,dz);zeig.visible=d>2.6;zeig.position.set(sp.position.x+dx/d*1.05,.05,sp.position.z+dz/d*1.05);zeig.rotation.y=Math.atan2(dx,dz);}

// ---------- Start
let geldAn=-1;
async function start(){try{await Promise.all([document.fonts.load('800 40px "Baloo 2"'),document.fonts.load('700 40px "Baloo 2"')]);}catch(e){}
  symbole();F.vorrat(14);EW=einrichten({scene,G,ICON,FONT,leinwand,boden,ao,kiste,pop,schein,schild,blase,funken,weg,laeufer,sp:()=>sp,nah:(x,z,d)=>Math.hypot(camZ.x-x,camZ.z-z)<d});$('#geldbild').src=iconUrl('geld');$('#muenzbild').src=iconUrl('muenze');raum();
  const tr=D.tresen();tr.position.set(EIN,0,3.3);scene.add(tr);kiste(EIN,3.3,3.5,1.0);ao(EIN,3.3,3.4,.95);
  const r=D.reifenRegal();r.position.set(REG.x,0,REG.z);scene.add(r);kiste(REG.x,REG.z,.95,3.0);ao(REG.x,REG.z,.95,3.0);boden(1.7,2.9,.28,'#ffffff',REGZ.x,REGZ.z,.005);boden(1.54,2.74,.24,'#ffe3a8',REGZ.x,REGZ.z,.009);
  kiste(-5.15,6.1,1.4,2.6);const wb=D.werkbank();wb.position.set(-1.35,0,-8.45);scene.add(wb);kiste(-1.35,-8.45,2.7,1);ao(-1.35,-8.45,2.6,.85);
  for(const[x,z,g]of[[-5.5,-8.5,1.15],[5.6,7.3,.95],[.15,7.3,.95]]){const p=D.pflanze(g);p.position.set(x,0,z);scene.add(p);ao(x,z,.6*g,.6*g);kiste(x,z,.55,.55);}
  const tp=boden(2.1,1.15,.2,'#3ccb6c',EIN,7.1,.006);boden(1.9,.95,.15,'#5fdc8a',EIN,7.1,.01);boden(2.1,1.15,.2,'#ff8a3c',3.3,7.1,.006);boden(1.9,.95,.15,'#ffa868',3.3,7.1,.01);
  empZone=[boden(2.0,1.35,.3,'#ffffff',EMP.x,EMP.z,.006),boden(1.84,1.19,.25,'#cdbbff',EMP.x,EMP.z,.01)];empRing=schild(160,160);empRing.position.set(EIN+.3,2.5,3.3);empRing.scale.setScalar(1.15);
  for(let i=0;i<3;i++)staende.push(new Stand(i));staende[0].auf(false);
  sp=F.spieler(G.look);lrad=new D.Rad('#f0372a');lrad.visible=false;scene.add(lrad);traeger(sp,G.kap);sp.position.set(-.6,0,1.2);sp.rotation.y=YAW;scene.add(sp);sp.b.handslot_r.add(schl);schl.rotation.set(0,0,0);schl.visible=false;
  scene.add(pfeil,zeig);camZ.copy(sp.position);
  FB=fabrik({scene,G,EW,boden,ao,kiste,fliege,pop,konfetti,funken,zahle,fak,klang,blase,schild,ring,Kasse,leinwand,rr,FONT,ICON,nimm,gib,traeger,stapelWeiter,weg,Kunde,zahl,spaeter,YAW,abzweig:w=>LA.abzweig(w),sp:()=>sp,radFarbe:f=>f,nah:(x,z,d)=>Math.hypot(camZ.x-x,camZ.z-z)<d});
  LA=laden({scene,G,EW,boden,ao,kiste,fliege,pop,konfetti,funken,zahle,fak,klang,blase,schild,ring,Kasse,leinwand,rr,FONT,ICON,nimm,gib,traeger,stapelWeiter,weg,Kunde,spaeter,YAW,rush,meldung,vib,sp:()=>sp,nah:(x,z,d)=>Math.hypot(camZ.x-x,camZ.z-z)<d});
  PK=park({scene,G,klang,funken,konfetti,leinwand,FONT,YAW,zahl,vib,blende,parkUi,parkFertig,sp:()=>sp,rad:()=>rad,FB:()=>FB,LA:()=>LA,camSetz:p=>camZ.copy(p).setY(0)});
  for(const p of PLAN)if(G.frei[p.id])frei(p.id,false);sp.kap=G.kap;G.ende=PLAN.every(p=>G.frei[p.id])?1:0;for(const d of DEKO)if(G.ein.d[d.id])EW.deko(d.id,false);felderPruefen();fortschritt();if(!G.auf)auftragNeu(G.frei.halle?8:G.frei.mechaniker?4:0);auftragZeigen();rueckkehr();
  for(let i=0;i<2;i++){const k=new Kunde();kunden.push(k);schlange.push(k);k.i=i;k.da=true;k.f.position.copy(platz(i));k.f.rotation.y=Math.PI;k.blick=Math.PI;}
  weiter(.016);renderer.compile(scene,cam);zeichnen();$('#laden').remove();requestAnimationFrame(bild);window.fertig=1;}
let takt=0,bueV=0;
function parkSteuern(dt){let x=joy.x,y=joy.y;if(tast.KeyA||tast.ArrowLeft)x-=1;if(tast.KeyD||tast.ArrowRight)x+=1;if(tast.KeyW||tast.ArrowUp)y-=1;if(tast.KeyS||tast.ArrowDown)y+=1;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}const c=Math.cos(YAW),s=Math.sin(YAW);PK.tick(dt,x*c+y*s,-x*s+y*c);}
function weiter(dt){G.zeit+=dt;termineWeiter(dt);if(PK.an)parkSteuern(dt);else spielerWeiter(dt);empfangWeiter(dt);if(empF){const a=empRing.visible;empF.play(a?'Interact':'Idle');empF.update(dt);}kundenWeiter(dt);for(const m of mechs)mechWeiter(m,dt);akkuWeiter(dt);for(const s of staende)s.tick(dt);felderWeiter(dt);fluegeWeiter(dt);geldWeiter(dt);popsWeiter(dt);konfWeiter(dt);funkWeiter(dt);FB.tick(dt);LA.tick(dt);EW.tick(dt);autosWeiter(dt);zeitWeiter(dt);bueroWeiter(dt);parkFeld(dt);rushWeiter(dt);auftragZeigen();if(PK.an)pfeil.visible=zeig.visible=false;else wegweiser(dt);if((takt+=dt)>20){takt=0;sichern();}
  if(PK.an)schwenk=null;const f=1-Math.exp(-dt*(schwenk&&schwenk.t>0?3.2:5));let zx=null,zz;if(schwenk){schwenk.t+=dt;if(schwenk.t>1.5||sp.laeuft)schwenk=null;else if(schwenk.t>0){zx=schwenk.x;zz=schwenk.z;}}
  camZ.x=lerp(camZ.x,zx!=null?zx:PK.an?sp.position.x:sp.position.x<-5?-4.3+(sp.position.x+5)*(LA.offen?.965:.86):sp.position.x<5?sp.position.x*.86:4.3+(sp.position.x-5)*(FB.offen?.965:.5),f);camZ.z=lerp(camZ.z,PK.an?sp.position.z-.6:clamp(zx!=null?zz:sp.position.z,-6.2,3.4)-.3,f);bueV=lerp(bueV,bueAuf?4.3*camD/40:0,1-Math.exp(-dt*6));if(bueV>.01){tv.set(Math.sin(YAW)*bueV,0,Math.cos(YAW)*bueV);}else tv.set(0,0,0);const bx=tv.x,bz=tv.z;cam.position.copy(camZ).addScaledVector(camDir,camD);cam.position.x+=bx;cam.position.z+=bz;cam.lookAt(camZ.x+bx,.6,camZ.z+bz);
  // Nur Figuren zeigen (und bewegen), die im Bild sind
  cam.updateMatrixWorld();frM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fru.setFromProjectionMatrix(frM);for(const k of kunden)sehen(k.f);for(const m of mechs)sehen(m);if(empF)sehen(empF);for(const l of FB.lager)sehen(l);for(const k of FB.kaeufer)sehen(k.f);for(const k of FB.weg)sehen(k.f);for(const f of LA.figuren())if(f)sehen(f);
  if(FB.g)FB.g.visible=camZ.x>-9&&!PK.an;if(LA.g)LA.g.visible=camZ.x<9.5&&!PK.an;
  mitte.set(camZ.x+bx,0,camZ.z+bz);aoS.bauen();bodenS.bauen();
  if(geldAn!==G.geld){const d=G.geld-geldAn;geldAn=geldAn<0?G.geld:geldAn+Math.sign(d)*Math.ceil(Math.abs(d)*.35);$('#geld b').textContent=geldAn.toLocaleString('de-DE')+' €';}}
const fru=new THREE.Frustum(),frM=new THREE.Matrix4(),kugel=new THREE.Sphere(V(0,0,0),2.2),mitte=V(0,0,0);const sehen=f=>{kugel.center.set(f.position.x,.9,f.position.z);f.visible=fru.intersectsSphere(kugel);};
// Schattenbild folgt der Kamera, am Raster ausgerichtet, damit die Kanten beim Laufen nicht flimmern.
// (In jedem zweiten Bild auszusetzen spart kaum etwas, laesst die Schatten beim Radfahren aber zittern.)
function zeichnen(){{const c=sonne.shadow.camera,w=sMass.r-sMass.l,h=sMass.t-sMass.b,tx=w/sonne.shadow.mapSize.x,ty=h/sonne.shadow.mapSize.y,a=mitte.dot(sR),b=mitte.dot(sU);if(c.left!==sMass.l||c.right!==sMass.r||c.top!==sMass.t||c.bottom!==sMass.b){Object.assign(c,{left:sMass.l,right:sMass.r,top:sMass.t,bottom:sMass.b,near:1,far:62});c.updateProjectionMatrix();}c.up.copy(sOben);
    sonne.target.position.copy(mitte).addScaledVector(sR,Math.round(a/tx)*tx-a).addScaledVector(sU,Math.round(b/ty)*ty-b);sonne.position.copy(sonne.target.position).addScaledVector(sRicht,32);}
  renderer.render(scene,cam);}
let alt=0,lang=0,nB=0,ruhig=0,hoch=0,fT=0,fN=0;
function bild(t){requestAnimationFrame(bild);const dt=Math.min(.05,(t-alt)/1000||.016);const roh=t-alt;alt=t;if(window.stopp)return;weiter(dt);zeichnen();
  if(G.fps){fT+=roh;fN++;if(fT>500){$('#fps').hidden=false;$('#fps').textContent=Math.round(fN*1000/fT)+' Bilder pro Sekunde · Schärfe '+Math.round(pr/DPR*100)+' %';fT=fN=0;}}else if(!$('#fps').hidden)$('#fps').hidden=true;
  if(roh<1000){lang+=Math.min(roh,250);if(++nB===80){const m=lang/80;lang=nB=0;if(m>20.5&&guete<GUETE.length-1){guete++;groesse();ruhig=0;}else if(m<17.6){if(++ruhig>40&&guete>0&&hoch<2){guete--;hoch++;ruhig=0;groesse();}}else ruhig=0;}}}
addEventListener('visibilitychange',()=>{klang.pause();if(document.hidden&&!G.weg)sichern();});addEventListener('pagehide',()=>{klang.m.pause();if(!G.weg)sichern();});
window.__k=klang;window.__t={F,D,fru,sonne,get EW(){return EW;},stimmung,zeichnen,get LA(){return LA;},get PK(){return PK;},PARKZ,LADORT,joyP:joy,camNull:()=>camZ.copy(sp.position),G,weiter,staende,schlange,kunden,felder,joy,renderer,scene,cam,get sp(){return sp;},mechs,get FB(){return FB;},weg,LAGERORT,PLAN,male:()=>zeichnen(),ziel,gezahlt,akkus,BUE,buePreis,BZ,camDir,camZ};
start();
