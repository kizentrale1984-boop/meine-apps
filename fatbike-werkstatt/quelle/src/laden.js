// Stufe 3: der Fatbike-Laden mit Regalen, Kasse und Ausstellungs-Podesten
import {THREE,V,Kit,toy,clamp,lerp,angLerp} from './lib.js';
import * as F from './figuren.js';
import * as D from './dinge.js';
import {laeufer} from './fabrik.js';
export const LX0=-22.2,LTOR=[.9,3.3];
export const RE=[{w:'flasche',n:'Trinkflaschen',x:-14.8,z:.2,c:'#2b9bff',wert:60},{w:'helm',n:'Helme',x:-19.3,z:.2,c:'#ff4b2e',wert:200},{w:'schloss',n:'Schlösser',x:-14.8,z:-3.6,c:'#9a5cf5',wert:120},{w:'tasche',n:'Taschen',x:-19.3,z:-3.6,c:'#1fc98a',wert:260}];
for(const q of RE){q.pad={x:q.x,z:q.z-1.42};q.vorn=q.z+1.3;}
export const LADORT={};[['schloss',-20.6],['helm',-18],['flasche',-15.4],['tasche',-12.8]].forEach(([w,x])=>LADORT[w]={x,z:-6.75,px:x,pz:-8.15,c:RE.find(q=>q.w===w).c});
export const POD=[{x:-9.3,z:-3.0},{x:-9.3,z:-6.8}],PICK={x:8.3,z:6.75},BIKEWERT=1800;
const TK={x:-10.4,z:4.75},STAFF={x:-10.4,z:3.4};
// Figur sitzt auf einem Fatbike und faehrt
export function reite(f,rad,dt,v){f.ph+=v*dt*2.4;f.play('Sit_Chair_Idle',.12);f.pose='fahren';f.mesh.position.set(0,.5,-.2);rad.visible=true;rad.position.copy(f.position);rad.rotation.set(0,f.rotation.y-Math.PI/2,0);rad.rollen(v*dt);}
export const absteigen=f=>f.mesh.position.set(0,0,0);

export function laden(C){
  const {scene,G,boden,ao,kiste,fliege,pop,konfetti,funken,zahle,fak,klang,blase,schild,ring,Kasse,leinwand,rr,FONT,ICON,nimm,gib,traeger,stapelWeiter,weg,Kunde,spaeter,YAW}=C;
  const la={offen:false,an:[],pod:[],gaeste:[],reihe:[],pick:null,kass:null,fuell:null,fahrer:null,kt:0,STAFF,voll:12};
  const hell=(c,t)=>'#'+new THREE.Color(c).lerp(new THREE.Color('#fff'),t).getHexString();
  const symbolBoden=(w,x,z,s)=>{const t=new THREE.CanvasTexture(ICON[w]);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.position.set(x,.03,z);m.rotation.y=YAW;m.renderOrder=2;la.g.add(m);};
  const matte=(w,d,c,x,z)=>{boden(w+.16,d+.16,.24,'#ffffff',x,z,.005);boden(w,d,.2,c,x,z,.008);};
  la.auf=neu=>{la.offen=true;const g=la.g=new THREE.Group();scene.add(g);const B=-6.37-LX0,mx=(LX0-6.37)/2;
    const t=leinwand(256,256,x=>{const a=['#fff1dc','#ffdcc2'];for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=a[(i+j)%2];x.fillRect(i*64,j*64,64,64);}x.strokeStyle='rgba(214,150,110,.25)';x.lineWidth=2;for(let i=0;i<5;i++){x.strokeRect(i*64,-4,64,264);x.strokeRect(-4,i*64,264,64);}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(B/4,17.2/4);
    const bo=new THREE.Mesh(new THREE.PlaneGeometry(B+.3,17.2).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:t,roughness:.5}));bo.position.set(mx,0,-.6);bo.receiveShadow=true;g.add(bo);
    const k=new Kit(),W='#16b8a0';const wand=(w,h,d,x,z,c=W)=>{k.box(w,h+.4,d,c,x,-.4,z,.03);k.box(w+.08,.2,d+.1,'#ffffff',x,h,z,.07);k.box(w+.07,.72,d+.07,'#ffffff',x,-.4,z,.03);};
    wand(B+.3,2.7,.34,mx-.1,-9.37);wand(.34,2.7,17.5,LX0-.17,-.5);
    for(const[a,b]of[[LX0-.3,-19.2],[-16.4,-10.8],[-8.0,-6.3]])wand(b-a,.75,.34,(a+b)/2,8.17);
    for(const[x,c]of[[-19.2,'#3ccb6c'],[-16.4,'#3ccb6c'],[-10.8,'#ff8a3c'],[-8.0,'#ff8a3c']]){k.box(.34,1.05,.5,'#ffffff',x,0,8.17,.08);k.sph(.2,c,x,1.18,8.17);}
    // niedrige Trennwand zur Werkstatt mit Durchgang
    wand(.34,.75,LTOR[0]+9.37,-6.37,(LTOR[0]-9.37)/2,'#35a7de');wand(.34,.75,8.3-LTOR[1],-6.37,(8.3+LTOR[1])/2,'#35a7de');
    for(const z of LTOR){k.box(.46,1.5,.46,'#ffffff',-6.37,0,z,.08);k.sph(.22,'#16b8a0',-6.37,1.68,z);}
    k.box(B-.2,.14,.08,'#ffc21f',mx,1.9,-9.18,.03);k.box(.08,.14,17,'#ffc21f',LX0+.04,1.9,-.6,.03);
    for(const z of[-5,-.6,3.8]){k.box(.1,1.25,2.6,'#ffffff',LX0+.03,.45,z,.05);for(const s of[-.62,.62])k.box(.06,1.03,1.12,'#c9f0ff',LX0+.08,.56,z+s,.03);}
    // Kasse, Sitzecke, Lager
    k.box(10.4,.05,1.9,'#e8b48a',-16.7,0,-8.2,.03);k.cyl(1.5,1.5,.03,'#7c3cf2',-20,.006,5.2);k.cyl(1.22,1.22,.034,'#b590ff',-20,.007,5.2);k.prop('lamp_standing',-21.4,0,6.9,0,.9);
    const m=k.mesh();g.add(m);
    const kt=D.kassentresen();kt.position.set(TK.x,0,TK.z);g.add(kt);kiste(TK.x,TK.z,2.7,.95);ao(TK.x,TK.z,2.7,.95);
    matte(2.0,1.15,'#ffd98a',STAFF.x,STAFF.z);la.staffM=[];
    kiste(-6.37,(LTOR[0]-9.2)/2,.34,LTOR[0]+9.2);kiste(-6.37,(8+LTOR[1])/2,.34,8-LTOR[1]);
    for(const[x,z]of[[-21.4,-8.4],[-21.5,2.6],[-13.6,7.3],[-7.2,-8.6]]){const p=D.pflanze(1.05);p.position.set(x,0,z);g.add(p);ao(x,z,.6,.6);kiste(x,z,.55,.55);}
    const sch=leinwand(1024,190,(x,w,h)=>{x.fillStyle='#ff4b2e';rr(x,6,6,w-12,h-12,58);x.fill();x.lineWidth=13;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font='800 106px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('FATBIKE-LADEN',w/2,h/2+9);});
    const sm=new THREE.Mesh(new THREE.PlaneGeometry(5.4,1),new THREE.MeshStandardMaterial({map:sch,transparent:true,roughness:.6}));sm.position.set(-15.5,2.62,-8.95);sm.rotation.x=-.18;g.add(sm);
    la.kasse=new Kasse(-7.75,4.35,20);la.ring=schild(160,160);la.ring.scale.set(1.05,1.05,1);la.ring.position.set(TK.x,2.5,TK.z);
    la.regal(0,neu);if(neu){konfetti(-7.5,1,2,70);klang.fanfare();}};
  // ---------- Regal + Palette im Lager
  la.regal=(i,neu)=>{const q=RE[i],g=D.gondel(q.c);g.position.set(q.x,0,q.z);la.g.add(g);kiste(q.x,q.z,3.1,1.05);ao(q.x,q.z,3.1,1.1);
    const im=new THREE.InstancedMesh(D.wareGeo(q.w),toy,la.voll);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;const mm=new THREE.Matrix4(),qu=new THREE.Quaternion(),s=V(.82,.82,.82);for(let j=0;j<la.voll;j++){const o=j%2===0,sp=j>>1;mm.compose(V(q.x-1.18+sp*.472,o?.5:.93,q.z+(o?.26:-.2)),qu,s);im.setMatrixAt(j,mm);}im.instanceMatrix.needsUpdate=true;im.count=0;la.g.add(im);
    matte(2.5,1.0,hell(q.c,.25),q.pad.x,q.pad.z);symbolBoden(q.w,q.pad.x,q.pad.z,.9);
    const l=LADORT[q.w],p=D.palette(q.w,l.c);p.position.set(l.px,.05,l.pz);la.g.add(p);kiste(l.px,l.pz,1.5,1.3);ao(l.px,l.pz,1.5,1.3);matte(2.14,.94,hell(l.c,.5),l.x,l.z);symbolBoden(q.w,l.x,l.z,.85);
    const a={i,q,im,n:0,unter:0,sitz:[],bl:null};la.an.push(a);setN(a,neu?4:6);if(neu){pop(g);pop(p);if(i){konfetti(q.x,1.2,q.z,60);klang.fanfare();}}};
  const setN=(a,n)=>{a.n=n;a.im.count=clamp(n,0,la.voll);};
  const slot=(a,j)=>{j=clamp(j,0,la.voll-1);const o=j%2===0,sp=j>>1;return V(a.q.x-1.18+sp*.472,o?.5:.93,a.q.z+(o?.26:-.2));};
  la.geben=(f,a)=>{if(a.n+a.unter>=la.voll)return false;a.unter++;if(!gib(f,a.q.w,slot(a,a.n+a.unter-1),()=>{a.unter--;setN(a,a.n+1);if(f===C.sp()){klang.plopp(.95);G.mat++;}})){a.unter--;return false;}return true;};
  la.beiRegal=(p,a)=>Math.abs(p.x-a.q.pad.x)<1.6&&Math.abs(p.z-a.q.pad.z)<.85;
  // ---------- Podeste fuer Fatbikes aus der eigenen Fabrik
  la.podest=(i,neu)=>{const p=POD[i],g=D.podest(['#ffc21f','#ff4f9a'][i]);g.position.set(p.x,0,p.z);la.g.add(g);kiste(p.x,p.z,2.1,2.1);ao(p.x,p.z,2.5,2.5);const o={...p,i,g,rad:null,res:null,dreh:new THREE.Group()};o.dreh.position.set(p.x,.3,p.z);la.g.add(o.dreh);la.pod.push(o);
    if(!la.pickM){la.pickM=1;matte(2.7,1.3,'#ffe28a',PICK.x,PICK.z);symbolBoden('stern',PICK.x,PICK.z,.9);}if(neu){pop(g);konfetti(p.x,1,p.z,60);klang.fanfare();stelle(o,'#f0372a');}};
  const stelle=(o,f)=>{const r=new D.Rad(f);o.rad=r;o.dreh.add(r);r.scale.setScalar(.01);pop(r,.4);};
  la.bedarf=()=>la.pod.filter(p=>!p.rad).length-(la.pick?1:0)-(C.sp().liefert?1:0)-(la.fahrer&&la.fahrer.hat?1:0);
  // kommt ein fertiges Rad vom Band, darf der Laden es haben
  la.abzweig=w=>{if(!la.offen||!la.pod.length||la.pick||la.bedarf()<=0)return false;la.pick={f:w.f,da:false};fliege(w.m,w.m.position.clone(),V(PICK.x,0,PICK.z),.7,()=>{const r=new D.Rad(w.f);r.position.set(PICK.x,0,PICK.z);scene.add(r);la.pick.r=r;la.pick.da=true;},1.6,0);return true;};
  const nimmRad=()=>{const p=la.pick;scene.remove(p.r);la.pick=null;return p.f;};
  const freiesPodest=p=>la.pod.find(o=>!o.rad&&Math.hypot(p.x-o.x,p.z-o.z)<2.25);
  // ---------- was der Spieler hier tut
  la.spieler=(sp,dt)=>{if(!la.offen)return;
    for(const a of la.an)if(la.beiRegal(sp.position,a)&&(sp.gt=(sp.gt||0)-dt)<=0&&sp.stapel.some(o=>o.userData.t===a.q.w)){sp.gt=.12;la.geben(sp,a);}
    if(la.pick&&la.pick.da&&!sp.liefert&&Math.hypot(sp.position.x-PICK.x,sp.position.z-PICK.z)<1.5){sp.liefert=nimmRad();klang.spiel('klack');C.meldung('Fahr das Fatbike zum Podest im Laden!');}
    if(sp.liefert){const o=freiesPodest(sp.position);if(o){stelle(o,sp.liefert);sp.liefert=null;klang.fertig();konfetti(o.x,1.2,o.z,30);C.vib(20);}}};
  // ---------- Gaeste
  const lauf=(k,x,z,f)=>{k.ph='lauf';k.gehe(weg(k.f.position,{x,z}).map(p=>[p.x,p.z]),f);};
  function gastNeu(drin){const k=new Kunde({kauf:true});k.rad.visible=false;k.art='warten';traeger(k.f,5);k.korb=0;k.n=0;const p=la.pod.find(p=>p.rad&&!p.res);
    if(p&&Math.random()<.45){p.res=k;k.pod=p;k.will=[];}else{const l=[...la.an].sort(()=>Math.random()-.5);k.will=l.slice(0,1+Math.floor(Math.random()*Math.min(3,l.length)));}
    k.f.position.set(drin?-17.8:-38,0,drin?8:10.7);la.gaeste.push(k);k.ph='lauf';k.gehe([[-17.8,10.5],[-17.8,6.9]],()=>naechstes(k));}
  function naechstes(k){k.bl.visible=false;if(k.pod){const p=k.pod;lauf(k,p.x-2.0,p.z,()=>{k.blick=Math.PI/2;k.ph='schau';k.t=1.5;blase(k.bl,['rad']);k.bl.visible=true;});return;}
    const a=k.will[0];if(a){const s=[0,-.95,.95].find(o=>!a.sitz.includes(o))??(Math.random()-.5)*2;a.sitz.push(s);k.sitz=s;lauf(k,a.q.x+s,a.q.vorn,()=>{k.blick=Math.PI;k.ph='regal';k.t=.45;k.wart=0;});return;}
    if(k.n){k.ph='kasse';k.ri=-1;la.reihe.push(k);}else raus(k);}
  const frei=(k,a)=>{const i=a.sitz.indexOf(k.sitz);if(i>=0)a.sitz.splice(i,1);};
  function raus(k){k.ph='raus';k.gehe([[-9.4,6.9],[-9.4,8.7],[-11,11.1],[-38,11.1]],()=>weg_(k));}
  function weg_(k){la.gaeste.splice(la.gaeste.indexOf(k),1);k.weg_();}
  function gast(k,dt){
    if(k.ph==='regal'){const a=k.will[0];if(a.n>0){k.bl.visible=false;k.t-=dt;if(k.t<=0){const von=slot(a,a.n-1);setN(a,a.n-1);nimm(k.f,a.q.w,von);k.korb+=a.q.wert;k.n++;k.will.shift();frei(k,a);k.ph='nimmt';spaeter(.4,()=>naechstes(k));}}
      else{blase(k.bl,[a.q.w]);k.bl.visible=true;if((k.wart+=dt)>25){k.will.shift();frei(k,a);naechstes(k);}}}
    if(k.ph==='schau'&&(k.t-=dt)<=0){const p=k.pod,f=p.rad.farbe,wert=Math.round(BIKEWERT*fak('laden')*C.rush()/20);p.dreh.remove(p.rad);p.rad=null;p.res=null;k.pod=null;k.rad.setzeFarbe(f);zahle(la.kasse,V(p.x,1.4,p.z),wert);G.lad+=1;if(C.nah(p.x,p.z,12)){klang.spiel('kasse');konfetti(p.x,1.4,p.z,36);}
      blase(k.bl,['herz']);k.ph='raus';k.f.position.set(p.x-1.9,.5,p.z);k.art='fahren';k.f.play('Sit_Chair_Idle',.05);k.f.pose='fahren';k.f.pw=1;k.v=1;k.blick=null;k.gehe([[-12.4,p.z+1.6],[-12.5,2],[-12.5,5.6],[-11,7.1],[-9.5,8.4],[-10.6,10.6],[-38,11]],()=>weg_(k));spaeter(1.2,()=>{k.bl.visible=false;k.rad.visible=true;});k.rad.visible=true;}
    k.tick(dt);stapelWeiter(k.f,dt,k.v);}
  // ---------- Kasse
  function kasse(dt){const sp=C.sp();la.reihe.forEach((k,i)=>{if(k.ri!==i){const erst=k.ri<0;k.ri=i;k.da=false;const x=TK.x-i*1.45,z=6.05,da=()=>{k.da=true;k.blick=Math.PI;};if(erst){lauf(k,x,z,da);k.ph='kasse';}else k.gehe([[x,z]],da);}});
    const e=la.reihe[0],wer=la.kass||(Math.abs(sp.position.x-STAFF.x)<1.25&&Math.abs(sp.position.z-STAFF.z)<.85);la.wartet=!!(e&&e.da);la.ring.visible=false;
    if(e&&e.da&&wer){la.ring.visible=C.nah(TK.x,TK.z,13);if(la.ring.visible)ring(la.ring,1-e.f.stapel.length/e.n,'#16b8a0','geld');if((la.kt-=dt)<=0){la.kt=la.kass?.42/fak('helfer'):.24;const n=C.nah(TK.x,TK.z,10);
      if(e.f.stapel.length){gib(e.f,e.f.stapel.at(-1).userData.t,V(TK.x+.35,1.25,TK.z));if(n)klang.spiel('klack',.7,1.2);}
      else if(!e.f.unterwegs){zahle(la.kasse,V(TK.x,1.4,TK.z),Math.round(e.korb*fak('laden')*C.rush()/20));G.lad+=e.n;if(n)klang.spiel('kasse',.9);la.reihe.shift();blase(e.bl,['herz']);e.bl.visible=true;spaeter(1.3,()=>{e.bl.visible=false;});raus(e);}}}}
  // ---------- Team
  la.team=(id)=>{if(id==='kass'){la.kass=F.verkauf(0);la.kass.position.set(TK.x,0,TK.z-.95);scene.add(la.kass);}
    if(id==='fuell'){const l=la.fuell=F.verkauf(1);traeger(l,5);l.position.set(-17,0,-5.6);scene.add(l);laeufer(l,weg,()=>3.2*fak('helfer'));}
    if(id==='fahrer'){const l=la.fahrer=F.verkauf(2);l.position.set(7.7,0,5.2);l.rad=new D.Rad('#f0372a');l.rad.visible=false;scene.add(l,l.rad);laeufer(l,weg,()=>(l.hat?5.4:3.6)*fak('helfer'));}};
  function fuellen(l,dt){l.geht=0;const hat=l.stapel[0]?.userData.t;
    if(!l.a){l.a=la.an.filter(a=>(!hat||a.q.w===hat)&&a.n+a.unter<la.voll-2).sort((a,b)=>a.n-b.n)[0]||null;l.ph=hat?'hin':'holen';l.pfad=null;if(!l.a&&hat&&(l.wart=(l.wart||0)+dt)>5){l.wart=0;const o=LADORT[hat];while(l.stapel.length)gib(l,hat,V(o.px,1,o.pz));}}
    if(l.a){const a=l.a,o=LADORT[a.q.w];if(l.ph==='holen'){if(l.folge(o.x,o.z,dt)){const soll=Math.min(l.kap,la.voll-a.n-a.unter);if(l.stapel.length+l.unterwegs>=soll){if(!l.unterwegs){l.ph='hin';if(!l.stapel.length)l.a=null;}}else if((l.lt=(l.lt||0)-dt)<=0){l.lt=.26;nimm(l,a.q.w,V(o.px,1.1,o.pz));}}}
      else if(l.folge(a.q.pad.x,a.q.pad.z,dt)){if((l.lt=(l.lt||0)-dt)<=0){l.lt=.18;if(!l.stapel.length||!la.geben(l,a)){if(!l.unterwegs)l.a=null;}}}}
    l.play(l.geht?'Walking_A':'Idle',.15,l.geht?l.geht/1.7:1);stapelWeiter(l,dt,l.geht);l.update(dt);}
  function fahren(l,dt){l.geht=0;if(l.hat){const o=la.pod.find(o=>!o.rad);if(o&&l.folge(o.x-1.9,o.z,dt)){stelle(o,l.hat);l.hat=null;l.rad.visible=false;absteigen(l);}reite(l,l.rad,dt,l.geht);if(!l.hat){l.rad.visible=false;absteigen(l);l.pose=null;}}
    else{if(la.pick&&la.pick.da){if(l.folge(PICK.x,PICK.z-1.0,dt)){l.hat=nimmRad();l.rad.setzeFarbe(l.hat);l.rad.position.copy(l.position);}}else if(l.folge(7.7,5.2,dt))l.rotation.y=angLerp(l.rotation.y,YAW,.1);l.pose=null;l.play(l.geht?'Walking_A':'Idle',.15,l.geht?l.geht/1.7:1);}
    l.update(dt);}
  let takt=1;
  la.tick=dt=>{if(!la.offen)return;if((takt-=dt)<=0&&la.gaeste.length<8&&la.reihe.length<4){takt=(C.rush()>1?1.7:3.1);gastNeu(false);}
    for(const k of[...la.gaeste])gast(k,dt);kasse(dt);la.kasse.tick(dt);
    for(const p of la.pod)p.dreh.rotation.y+=dt*.5;
    if(la.kass){la.kass.play(la.ring.visible?'Interact':'Idle');la.kass.update(dt);}if(la.fuell)fuellen(la.fuell,dt);if(la.fahrer)fahren(la.fahrer,dt);};
  la.figuren=()=>[...la.gaeste.map(k=>k.f),la.kass,la.fuell,la.fahrer];
  // Wegweiser im Laden
  la.ziel=(sp,traegt)=>{if(sp.liefert){const o=la.pod.find(o=>!o.rad);return o?[o.x-1.6,o.z+.2,.4]:null;}
    if(la.wartet&&!la.kass)return Math.abs(sp.position.x-STAFF.x)<1.2&&Math.abs(sp.position.z-STAFF.z)<.8?null:[STAFF.x,STAFF.z,0];
    const a=la.an.find(a=>a.n+a.unter<la.voll-1&&traegt(a.q.w));if(a)return la.beiRegal(sp.position,a)?null:[a.q.pad.x,a.q.pad.z,0];if(la.kasse.n>=8)return[la.kasse.p.x,la.kasse.p.z,.2];
    if(!la.fuell){const b=[...la.an].sort((x,y)=>x.n-y.n)[0];if(b&&b.n<5){const o=LADORT[b.q.w];return Math.abs(sp.position.x-o.x)<1.1&&Math.abs(sp.position.z-o.z)<.6&&sp.stapel.length+sp.unterwegs<sp.kap?null:[o.x,o.z,0];}}return null;};
  return la;}
