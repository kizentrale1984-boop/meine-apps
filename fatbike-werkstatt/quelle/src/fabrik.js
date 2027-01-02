// Die Fatbike-Fabrik: Fliessband mit 8 Stationen, Materiallager, Lageristen, Verkauf
import {THREE,V,Kit,toy,matt,clamp,lerp,angLerp,prop} from './lib.js';
import * as F from './figuren.js';
import * as D from './dinge.js';
export const HX0=6.9,HX1=27.2;
// Band: Anfang hinten links, rechts herum, Ende vorn links
const P=[[10.2,-6.2],[24,-6.2],[24,5.4],[10.6,5.4]],LEN=[13.8,11.6,13.4],SEND=38.8;
// Name, Ware, Farbe, Strecke auf dem Band, Verkaufswert danach
export const ST=[
 {n:'Rahmenbau',w:'rohr',c:'#ff8a1f',s:1.4,wert:60},{n:'Lackiererei',w:'lack',c:'#ff3d7f',s:4.7,wert:100},
 {n:'Gabel & Lenker',w:'lenker',c:'#9a5cf5',s:8.0,wert:160},{n:'Motor-Räder',w:'motorrad',c:'#ffc21f',s:11.3,wert:260},
 {n:'Akkubau',w:'zellen',c:'#1fc98a',s:19.6,wert:380},{n:'Elektronik',w:'elektro',c:'#2b8bff',s:28.5,wert:480},
 {n:'Bremsen & Kette',w:'bremse',c:'#ff3326',s:32.0,wert:580},{n:'Endkontrolle',w:'sattel',c:'#1fb5d9',s:35.5,wert:800}];
const ort=(s,o={})=>{s=clamp(s,0,SEND);let i=0;while(i<2&&s>LEN[i]){s-=LEN[i];i++;}const a=P[i],b=P[i+1],t=s/LEN[i];o.x=lerp(a[0],b[0],t);o.z=lerp(a[1],b[1],t);o.r=[0,-Math.PI/2,-Math.PI][i];
  const e=.9,rest=LEN[i]-s;if(i<2&&rest<e)o.r-=Math.PI/4*(1-rest/e);else if(i>0&&s<e)o.r+=Math.PI/4*(1-s/e);return o;};
ST.forEach((q,i)=>{const o=ort(q.s);q.x=o.x;q.z=o.z;q.rot=i<4?0:i===4?-Math.PI/2:Math.PI;const c=Math.cos(q.rot),s=Math.sin(q.rot);const w=(x,z)=>({x:q.x+x*c+z*s,z:q.z-x*s+z*c});q.pad=w(0,i===4?1.5:1.48);q.kiste=w(1.42,1.06);q.welt=w;q.pw=i===4?1.3:2.0;q.pd=i===4?2.0:1.2;});
// Materialinsel in der Mitte
const INSEL={motorrad:[12.4,-1],lenker:[15.2,-1],lack:[18,-1],rohr:[20.8,-1],elektro:[12.4,1],zellen:[15.2,1],sattel:[18,1],bremse:[20.8,1]};
export const LAGERORT={};for(const k in INSEL){const[x,o]=INSEL[k];LAGERORT[k]={x,z:o<0?-2.85:1.95,px:x,pz:o<0?-1.5:.6,c:ST.find(s=>s.w===k).c};}
const hell=(c,t)=>'#'+new THREE.Color(c).lerp(new THREE.Color('#fff'),t).getHexString();
const FARBEN=['#f0372a','#1f73f5','#12b886','#ffae00','#7c3cf2'];

export function fabrik(C){
  const {scene,G,boden,ao,kiste,fliege,pop,konfetti,funken,klang,blase,schild,ring,Kasse,leinwand,rr,FONT,ICON,nimm,gib,traeger,stapelWeiter,weg,Kunde,zahl}=C;
  const fb={offen:false,an:[],verkauft:0,lager:[],kaeufer:[],tempo:1};
  const werk=[];let bandT=null,uhr=0,farb=0;
  const wand=(k,w,h,d,x,z)=>{k.box(w,h+.4,d,'#35a7de',x,-.4,z,.03);k.box(w+.08,.2,d+.1,'#ffffff',x,h,z,.07);k.box(w+.07,.72,d+.07,'#ffffff',x,-.4,z,.03);};
  fb.auf=neu=>{fb.offen=true;const B=HX1-HX0+.5,mx=(HX0+HX1)/2;
    const t=leinwand(256,256,x=>{x.fillStyle='#8fa6cf';x.fillRect(0,0,256,256);x.fillStyle='#9db4da';x.fillRect(0,0,128,128);x.fillRect(128,128,128,128);x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=3;x.strokeRect(0,0,128,128);x.strokeRect(128,128,128,128);});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(B/4,17.2/4);
    const g=new THREE.Group();scene.add(g);fb.g=g;
    const bo=new THREE.Mesh(new THREE.PlaneGeometry(B,17.2).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:t,roughness:.55}));bo.position.set(mx-.2,0,-.6);bo.receiveShadow=true;g.add(bo);
    const k=new Kit();wand(k,B+.3,2.7,.34,mx,-9.37);wand(k,.34,.75,17.5,HX1+.17,-.5);wand(k,2.0,.75,.34,7.7,8.17);wand(k,HX1-12.6,.75,.34,(HX1+12.6)/2+.1,8.17);
    for(const x of[8.75,12.55]){k.box(.34,1.05,.5,'#ffffff',x,0,8.17,.08);k.sph(.2,'#ffc21f',x,1.18,8.17);}
    k.box(B-.3,.14,.08,'#ffc21f',mx,1.9,-9.18,.03);
    for(const x of[13.2,16.6,20])for(const s of[-.5,.5])k.box(.92,.62,.06,'#bdeeff',x+s,2.0-.0,-9.18,.03);
    // Band-Gestell
    const bd=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),q=Math.abs(x1-x0)>.1;k.box(q?l:1.24,.34,q?1.24:l,'#3a4152',(x0+x1)/2,.06,(z0+z1)/2,.05);for(const s of[-.6,.6])k.box(q?l:.12,.14,q?.12:l,'#ffc21f',(x0+x1)/2+(q?0:s),.36,(z0+z1)/2+(q?s:0),.04);};
    bd(9.6,-6.2,23.4,-6.2);bd(24,-5.6,24,4.8);bd(23.4,5.4,10,5.4);for(const z of[-6.2,5.4]){k.box(1.24,.34,1.24,'#3a4152',24,.06,z,.05);k.cyl(.56,.56,.05,'#59627a',24,.42,z);k.box(.12,.14,1.3,'#ffc21f',24.6,.36,z,.04);k.box(1.3,.14,.12,'#ffc21f',24,.36,z+(z<0?-.6:.6),.04);}
    k.box(1.3,.1,2.0,'#59627a',10.6,.18,6.9,.03,0,.17);
    // Insel
    k.box(10.4,.06,3.7,'#5f739c',16.6,0,-.45,.03);
    k.box(1.7,.9,.7,'#7c3cf2',8.2,0,7.35,.1);k.box(1.8,.1,.8,'#ffffff',8.2,.9,7.35,.04);
    const m=k.mesh();g.add(m);
    bandT=leinwand(128,64,(x)=>{x.fillStyle='#59627a';x.fillRect(0,0,128,64);x.strokeStyle='#6f7994';x.lineWidth=9;for(const a of[0,64]){x.beginPath();x.moveTo(a+14,4);x.lineTo(a+36,32);x.lineTo(a+14,60);x.stroke();}});bandT.wrapS=bandT.wrapT=THREE.RepeatWrapping;
    const bm=new THREE.MeshStandardMaterial({map:bandT,roughness:.7});
    [[16.5,-6.2,13.8,0],[24,-.4,10.4,-Math.PI/2],[16.7,5.4,13.4,Math.PI]].forEach(([x,z,l,r])=>{const q=new THREE.PlaneGeometry(l,1.06).rotateX(-Math.PI/2);const uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*l/2);const e=new THREE.Mesh(q,bm);e.position.set(x,.415,z);e.rotation.y=r;e.receiveShadow=true;g.add(e);});
    // Waende und Hindernisse
    kiste(16.5,-6.2,13.9,1.2);kiste(24,-.4,1.2,12.8);kiste(17,5.4,14.2,1.2);kiste(16.6,-.45,10.2,3.5);kiste(8.2,7.35,1.8,.9);
    ao(16.5,-6.2,13.8,1.3);ao(24,-.4,1.3,12);ao(17,5.4,14,1.3);
    const tr=D.transporter();tr.position.set(13.5,-.13,12.6);g.add(tr);fb.tr=tr;
    fb.kasse=new Kasse(8.9,4.3,20);
    const sch=leinwand(1024,190,(x,w,h)=>{x.fillStyle='#7c3cf2';rr(x,6,6,w-12,h-12,58);x.fill();x.lineWidth=13;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font='800 104px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('FATBIKE-FABRIK',w/2,h/2+9);});
    const sm=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.04),new THREE.MeshStandardMaterial({map:sch,transparent:true,roughness:.6}));sm.position.set(10,2.62,-8.95);sm.rotation.x=-.18;g.add(sm);
    for(const[x,z]of[[26.4,-8.3],[26.5,7.1],[13.4,7.3]]){const p=D.pflanze(1.05);p.position.set(x,0,z);g.add(p);ao(x,z,.6,.6);}
    for(let i=0;i<2;i++)neuerKaeufer(i);
    fb.station(0,neu);};
  fb.station=(i,neu)=>{const q=ST[i],g=D.station(i,q.c);g.position.set(q.x,0,q.z);g.rotation.y=q.rot;fb.g.add(g);
    const o=q.welt(0,-1.6);ao(o.x,o.z,i===4?1.6:2.7,i===4?3:1.6);
    boden(q.pw+.55,q.pd+.3,.26,'#ffffff',q.pad.x,q.pad.z,.005);boden(q.pw+.39,q.pd+.14,.2,hell(q.c,.18),q.pad.x,q.pad.z,.008);symbolBoden(q.w,q.pad.x,q.pad.z,.95);
    const k=D.kiste(q.c);k.position.set(q.kiste.x,0,q.kiste.z);fb.g.add(k);kiste(q.kiste.x,q.kiste.z,.7,.7);
    const l=LAGERORT[q.w],p=D.palette(q.w,l.c);p.position.set(l.px,.06,l.pz);fb.g.add(p);ao(l.px,l.pz,1.5,1.3);boden(2.3,1.1,.24,'#ffffff',l.x,l.z,.005);boden(2.14,.94,.2,hell(l.c,.5),l.x,l.z,.008);symbolBoden(q.w,l.x,l.z,.85);
    const a={i,q,g,n:0,unter:0,wa:[],fort:0,stueck:null,bl:schild(256,176),ring:schild(160,160),kg:k};a.bl.scale.set(1.7,1.16,1);a.ring.scale.set(.95,.95,1);fb.an.push(a);
    if(neu){pop(g);pop(p);pop(k);konfetti(q.x,1.2,q.z,60);klang.fanfare();}
    if(i===0&&!neu)for(let j=0;j<3;j++)rein(a);};
  const symbolBoden=(w,x,z,s)=>{const t=new THREE.CanvasTexture(ICON[w]);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.position.set(x,.03,z);m.rotation.y=C.YAW;m.renderOrder=2;fb.g.add(m);};
  // Material in die Kiste legen
  const platzIn=(a,n)=>V(a.q.kiste.x,.52+n*Math.min(D.wareH(a.q.w),.2),a.q.kiste.z);
  const rein=a=>{const o=D.ware(a.q.w);o.scale.setScalar(.72);o.position.copy(platzIn(a,a.n));o.rotation.y=a.q.rot;fb.g.add(o);a.wa.push(o);a.n++;};
  fb.voll=6;
  fb.geben=(f,a)=>{if(a.n+a.unter>=fb.voll)return false;a.unter++;if(!gib(f,a.q.w,platzIn(a,a.n+a.unter-1),()=>{a.unter--;rein(a);if(f===C.sp())klang.plopp(.9);})){a.unter--;return false;}return true;};
  fb.beiStation=(p,a)=>Math.abs(p.x-a.q.pad.x)<a.q.pw/2+.35&&Math.abs(p.z-a.q.pad.z)<a.q.pd/2+.35;
  // Kaeufer warten draussen
  const wo=i=>[9.4-i*1.5,9.35];
  function neuerKaeufer(i){const k=new Kunde({kauf:true});k.f.position.set(i*-2+2,0,10.2);k.rad.visible=false;k.art='warten';fb.kaeufer.push(k);k.da=false;k.gehe([[wo(i)[0]-1,10.1],wo(i)],()=>{k.da=true;});k.blick=.5;k.kp=i;}
  function verkaufen(w){const wert=ST[w.stufe-1].wert,q=V(10.6,1,6.4);fb.verkauft++;G.fab=(G.fab||0)+1;const n=Math.round(wert/20);for(let i=0;i<n;i++)C.spaeter(.25+i*.022,()=>fliege(C.scheinE(),q,V(fb.kasse.p.x,.1+Math.min(fb.kasse.n,60)*.015,fb.kasse.p.z),.38,()=>fb.kasse.set(fb.kasse.n+1),1.3));
    if(C.nah(10,5,12)){klang.spiel('kasse');konfetti(10.6,1.4,5.8,w.stufe===8?40:14);}
    const k=w.stufe===8?fb.kaeufer.find(k=>k.da):null;
    if(k){fb.kaeufer.splice(fb.kaeufer.indexOf(k),1);fb.weg.push(k);scene.remove(w.m);k.rad.setzeFarbe(w.f);k.rad.visible=true;k.f.position.set(10.6,.5,6.2);k.f.rotation.y=0;k.art='fahren';k.f.play('Sit_Chair_Idle',.05);k.f.pose='fahren';k.f.pw=1;k.v=1.2;k.blick=null;k.gehe([[10.6,8.4],[11.6,10.0],[14,10.3],[38,10.4]],()=>{fb.weg.splice(fb.weg.indexOf(k),1);k.weg_();});
      fb.kaeufer.forEach((e,i)=>{e.kp=i;e.da=false;e.gehe([wo(i)],()=>{e.da=true;});});neuerKaeufer(fb.kaeufer.length);}
    else fliege(w.m,w.m.position.clone(),V(13.2,.9,12.6),.9,()=>pop(fb.tr,.3),3.2,0);}
  fb.weg=[];const oo={};
  const nah=a=>C.nah(a.q.x,a.q.z,8);
  function fertig(a,w){a.fort=0;a.ring.visible=false;w.stufe=a.i+1;w.soll++;w.halt=null;w.fix=false;a.stueck=null;if(a.zellT)a.g.zell.forEach(z=>z.visible=false);}
  fb.tick=dt=>{if(!fb.offen)return;uhr+=dt;let laeuft=false;const v=1.9*(fb.tempo>1?1.6:1);
    // neues Werkstueck am Anfang
    if(!werk.some(w=>w.s<ST[0].s+2.7&&w!==fb.an[0].stueck)&&!fb.an[0].stueck&&fb.an[0].n>0){const m=new THREE.Mesh(D.bikeStufe(1,''),toy);m.castShadow=m.receiveShadow=true;m.scale.setScalar(.01);scene.add(m);const w={m,s:ST[0].s,stufe:0,soll:0,f:FARBEN[farb++%5]};werk.push(w);}
    werk.sort((a,b)=>b.s-a.s);
    for(let i=0;i<werk.length;i++){const w=werk[i];if(w.ab)continue;const a=fb.an[w.soll];const ziel=a?a.q.s:SEND;const vor=werk[i-1];let max=ziel;if(vor&&!vor.ab)max=Math.min(max,vor.s-2.55);
      if(w.s<max-.001){w.s=Math.min(max,w.s+v*dt);laeuft=true;}
      if(w.s>=ziel-.002){if(!a){w.ab=true;verkaufen(w);werk.splice(i--,1);continue;}if(!a.stueck)a.stueck=w;}
      ort(w.s,oo);w.m.position.set(oo.x,.46,oo.z);w.m.rotation.y=oo.r;}
    if(laeuft&&bandT)bandT.offset.x-=dt*v/2;
    const sp=C.sp();
    for(const a of fb.an){const w=a.stueck,q=a.q,n=nah(a);let an=false;const hilft=!sp.laeuft&&fb.beiStation(sp.position,a);
      if(w){if(!a.fort&&!w.fix&&a.n>0){a.n--;const o=a.wa.pop();w.fix=true;a.schr=0;fliege(o,o.position.clone(),V(q.x,.95,q.z),.4,null,.9,3);o.visible=true;if(a.i===0){w.m.scale.setScalar(.01);}}
        if(w.fix){an=true;const alt=a.fort;a.fort+=dt/5*fb.tempo*(hilft?1.8:1);a.ring.visible=n;if(n){ring(a.ring,a.fort,q.c);a.ring.position.set(q.x,2.55,q.z);}
          if(alt<.5&&a.fort>=.5){w.m.geometry=D.bikeStufe(a.i+1,w.f);if(n){klang.spiel('klack');pop(w.m,.3);}else w.m.scale.setScalar(1);if(a.i===0)w.m.scale.setScalar(1);}
          if(n){a.ft=(a.ft||0)-dt;if(a.ft<=0){effekt(a,q);}}
          if(a.fort>=1){w.m.scale.setScalar(1);fertig(a,w);}}}
      a.hilft=an&&hilft;
      if(n||a.warAn){for(const[r,ph]of a.g.arme)r.tick(uhr,an,ph);if(a.g.presse){a.g.presse.position.y=an?1.55+Math.abs(Math.sin(uhr*4))*.3:1.85;a.g.zell.forEach((z,i)=>{z.visible=an?i/21<a.fort*1.25:false;});a.zellT=1;}}a.warAn=an;
      const leer=a.n+a.unter===0;a.bl.visible=leer&&n;if(a.bl.visible){blase(a.bl,[q.w]);a.bl.position.set(q.kiste.x,1.75+Math.sin(uhr*4)*.08,q.kiste.z);}}
    fb.kasse.tick(dt);
    for(const k of fb.kaeufer)k.tick(dt);for(const k of[...fb.weg])k.tick(dt);
    for(const l of fb.lager)lagerist(l,dt);};
  function effekt(a,q){const i=a.i;if(i===0||i===4){a.ft=.07;const o=i===0?{x:q.x+(Math.random()<.5?-.55:.45),z:q.z}:q.welt((Math.random()-.5)*1.2,-1.5);funken(o.x,i?1.3:1.0,o.z,i?2:4,i?'#a8ffe2':'#ffd45a',i?1.2:2.2,9,.055,.35);if((a.kl=(a.kl||0)-1)<=0){a.kl=10;klang.spiel('schweissen',i?.5:1,i?1.4:1,300);}}
    else if(i===1){a.ft=.03;const c=C.radFarbe(a.stueck.f);for(let j=0;j<2;j++){const o=q.welt(-.75+(Math.random()*3|0)*.75,-.95);funken(o.x,1.45,o.z,1,c,.5,.6,.2,.5,0,-.5,1.9);}if((a.kl=(a.kl||0)-1)<=0){a.kl=28;klang.spiel('spruehen',1,1,500);}}
    else{a.ft=.45;funken(q.x+(Math.random()-.5),1.1,q.z,3,'#ffffff',1.4,7,.05,.3);klang.spiel(i===5||i===7?'zahlen':'arm',i===5||i===7?.6:1,.9+Math.random()*.3,200);}}
  // ---------- Lageristen fuellen die Kisten selbst nach
  fb.lagerist=()=>{const l=F.lagerist(fb.lager.length);traeger(l,4);l.position.set(9,0,-1+fb.lager.length*1.2);scene.add(l);l.kenn='lager';fb.lager.push(l);};
  function lagerist(l,dt){l.geht=0;const hat=l.stapel[0]?.userData.t;
    if(!l.st){const frei=fb.an.filter(a=>!fb.lager.some(o=>o!==l&&o.st===a)&&(!hat||a.q.w===hat)&&a.n+a.unter<fb.voll-1).sort((a,b)=>a.n-b.n);l.st=frei[0]||null;l.pfad=null;l.phase=hat?'hin':'holen';if(!l.st&&hat&&(l.wart=(l.wart||0)+dt)>4){l.wart=0;const o=LAGERORT[hat];while(l.stapel.length)gib(l,hat,V(o.px,1,o.pz));}}
    if(l.st){const a=l.st,o=LAGERORT[a.q.w];
      if(l.phase==='holen'){if(l.folge(o.x,o.z,dt)){const soll=Math.min(l.kap,fb.voll-a.n-a.unter);if(l.stapel.length+l.unterwegs>=soll){if(!l.unterwegs){l.phase=l.stapel.length?'hin':null;l.pfad=null;if(!l.stapel.length)l.st=null;}}else if((l.lt=(l.lt||0)-dt)<=0){l.lt=.3;nimm(l,a.q.w,V(o.px,1.1,o.pz));}}}
      else if(l.folge(a.q.pad.x,a.q.pad.z,dt)){if((l.lt=(l.lt||0)-dt)<=0){l.lt=.2;if(!l.stapel.length||!fb.geben(l,a)){if(!l.unterwegs)l.st=null;}}}}
    l.play(l.geht?'Walking_A':'Idle',.15,l.geht?l.geht/1.7:1);stapelWeiter(l,dt,l.geht);l.update(dt);}
  fb.werk=werk;return fb;}
// gemeinsame Laufhilfe: folgt einem Weg um Hindernisse herum
export function laeufer(f,weg,tempo=3){f.folge=(x,z,dt)=>{const k=x+'|'+z;if(!f.pfad||f.pk!==k){f.pfad=weg(f.position,{x,z});f.pk=k;}let n=f.pfad[0];if(!n)return true;const dx=n.x-f.position.x,dz=n.z-f.position.z,d=Math.hypot(dx,dz);if(d<(f.pfad.length>1?.25:.08)){f.pfad.shift();if(!f.pfad.length)return true;f.geht=tempo;return false;}const s=Math.min(d,tempo*dt);f.position.x+=dx/d*s;f.position.z+=dz/d*s;f.rotation.y=angLerp(f.rotation.y,Math.atan2(dx,dz),1-Math.exp(-dt*10));f.geht=tempo;return false;};}
