// Gegenstaende: Fatbike, Reifen, Akku, Geld, Regal, Werkstatt-Moebel
import {THREE,V,Kit,net,sst,lerp,fasenBox,smin,smax,sCap,sBox,sSph,sEll,toy,matt,mat2d,clamp} from './lib.js';
const S='#343843',S2='#4d5362',M='#c6ced9';
function reifenGeo(lo){const k=new Kit(),R=.285,r=.135;k.add(new THREE.TorusGeometry(R,r,lo?8:12,lo?20:32),S);
  const g=new THREE.BoxGeometry(.05,.075,.1);const nl=lo?16:22;for(let i=0;i<nl;i++){const a=i/nl*Math.PI*2;for(const[z,t,o]of lo?[[.05,.0,0],[-.05,0,.5]]:[[.045,.0,0],[-.045,0,.5],[.108,.55,.5],[-.108,-.55,0]]){const b=a+o*Math.PI*2/nl,q=R+Math.cos(t)*(r+.004);k.add(g,S2,Math.cos(b)*q,Math.sin(b)*q,z,0,0,b+Math.PI/2);}}
  const t=new THREE.TorusGeometry(R,.012,4,lo?20:32);k.add(t,'#8b93a3',0,0,.132);k.add(t,'#8b93a3',0,0,-.132);return k.geo();}
function felgeGeo(c){const k=new Kit();k.add(new THREE.CylinderGeometry(.185,.185,.15,18,1,true),c,0,0,0,0,Math.PI/2);k.add(new THREE.TorusGeometry(.185,.022,5,20),M,0,0,.075);k.add(new THREE.TorusGeometry(.185,.022,5,20),M,0,0,-.075);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;k.box(.14,.045,.05,M,Math.cos(a)*.11+Math.sin(a)*.0225,Math.sin(a)*.11-Math.cos(a)*.0225,0,.01,0,0,a);}k.cyl(.06,.06,.2,S2,0,0,0,Math.PI/2);return k.geo();}
function akkuGeo(){const k=new Kit();k.box(.5,.2,.2,'#2fd07a',0,0,0,.05);k.box(.09,.215,.215,S,-.19,-.007,0,.04);k.box(.09,.215,.215,S,.19,-.007,0,.04);
  k.add(new THREE.ExtrudeGeometry(new THREE.Shape([[.01,.075],[-.055,-.012],[-.008,-.012],[-.02,-.075],[.055,.018],[.006,.018]].map(p=>new THREE.Vector2(...p))),{depth:.008,bevelEnabled:false}),'#ffffff',0,.2,0,0,-Math.PI/2);
  k.add(new THREE.ExtrudeGeometry(new THREE.Shape([[.01,.075],[-.055,-.012],[-.008,-.012],[-.02,-.075],[.055,.018],[.006,.018]].map(p=>new THREE.Vector2(...p))),{depth:.008,bevelEnabled:false}),'#ffffff',0,.1,.099);
  return k.geo();}
let c={};const ca=(n,f)=>c[n]||(c[n]=f());
const mk=g=>{const m=new THREE.Mesh(g,toy);m.castShadow=m.receiveShadow=true;return m;};
export const reifen=()=>mk(ca('r',()=>reifenGeo())),akku=()=>mk(ca('a',akkuGeo));
// Alles, was man tragen kann: [Bauplan, Hoehe]
const WARE={
 reifen:[k=>k.add(ca('r',()=>reifenGeo()),null,0,.14,0,0,Math.PI/2),.265],akku:[k=>k.add(ca('a',akkuGeo),null),.21],
 rohr:[k=>{[[0,.05,-.13],[0,.05,0],[0,.05,.13],[0,.15,-.065],[0,.15,.065]].forEach(([x,y,z])=>{k.cyl(.058,.058,.95,'#c3ccda',x,y,z,0,Math.PI/2,12);});for(const x of[-.28,.28])k.box(.07,.215,.4,'#ff8a1f',x,-.005,0,.03);},.22],
 lack:[k=>{k.cyl(.19,.17,.27,'#eef1f6',0,.135,0);k.cyl(.196,.19,.1,'#ff3d7f',0,.14,0);k.cyl(.2,.2,.03,'#c3ccda',0,.275,0);k.cyl(.165,.165,.03,'#ff3d7f',0,.285,0);},.31],
 lenker:[k=>{for(const s of[-1,1]){k.rod([-.3,.06,s*.1],[.3,.06,s*.13],.04,'#3a3f4d');k.rod([-.3,.07,0],[-.38,.09,s*.36],.032,'#3a3f4d');k.rod([-.38,.09,s*.3],[-.4,.095,s*.44],.046,'#7a4a2c');}k.box(.1,.1,.3,'#9a5cf5',-.28,.01,0,.03);},.15],
 motorrad:[k=>{k.add(new THREE.TorusGeometry(.285,.14,7,20),S,0,.14,0,0,Math.PI/2);k.cyl(.19,.19,.2,'#ffc21f',0,.14,0);k.cyl(.15,.15,.22,M,0,.14,0);k.cyl(.1,.1,.24,'#3a3f4d',0,.14,0);k.cyl(.06,.06,.26,'#ffc21f',0,.14,0);},.28],
 zellen:[k=>{k.box(.56,.09,.4,'#1fa36a',0,0,0,.03);for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=(i-1.5)*.125,z=(j-1)*.12;k.cyl(.052,.052,.21,(i+j)%2?'#2ee6a0':'#ffe14a',x,.17,z,0,0,10);k.cyl(.03,.03,.02,'#eef1f6',x,.285,z,0,0,8);}},.29],
 elektro:[k=>{k.box(.5,.13,.36,'#2b6fff',0,0,0,.04);k.box(.34,.05,.24,'#1f2430',0,.125,0,.02);k.box(.28,.012,.18,'#5fe0ff',0,.172,0,.005);},.2],
 bremse:[k=>{k.cyl(.23,.23,.035,'#dfe5ee',0,.05,0);for(let i=0;i<8;i++){const a=i*Math.PI/4;k.cyl(.03,.03,.04,'#6b7488',Math.cos(a)*.16,.052,Math.sin(a)*.16,0,0,8);}k.cyl(.07,.07,.07,'#3a3f4d',0,.06,0);k.box(.16,.12,.14,'#ff3326',.2,.0,0,.03);},.14],
 flasche:[k=>{k.box(.46,.07,.3,'#ffffff',0,0,0,.02);for(let i=0;i<3;i++)for(const z of[-.075,.075]){const x=(i-1)*.145,f=['#2b9bff','#ff4f9a','#ffc21f'][i];k.cyl(.062,.062,.17,f,x,.145,z,0,0,10);k.cyl(.035,.05,.05,'#3a3f4d',x,.25,z,0,0,8);}},.27],
 helm:[k=>{const g=new THREE.SphereGeometry(.24,18,9,0,Math.PI*2,0,Math.PI/2);g.scale(.92,.86,1.15);k.add(g,'#ff4b2e',0,.03,0);k.cyl(.222,.222,.04,'#3a3f4d',0,.03,0);for(const x of[-.085,0,.085])k.box(.03,.03,.34,'#ffffff',x,.205-Math.abs(x)*.25,-.01,.012);},.2],
 schloss:[k=>{const g=new THREE.TorusGeometry(.13,.034,8,16,Math.PI);k.add(g,'#9a5cf5',-.05,.045,0,0,-Math.PI/2,0);k.rod([-.18,.045,0],[-.18,.045,.14],.034,'#9a5cf5');k.rod([.08,.045,0],[.08,.045,.14],.034,'#9a5cf5');k.box(.38,.1,.1,'#3a3f4d',-.05,0,.18,.03);k.box(.06,.03,.04,'#ffc21f',-.05,.095,.18,.01);},.12],
 tasche:[k=>{k.box(.4,.27,.22,'#1fc98a',0,0,0,.06);k.box(.42,.12,.24,'#14a06c',0,.16,0,.05);k.box(.07,.1,.02,'#ffc21f',0,.12,.125,.01);k.rod([-.1,.29,0],[.1,.29,0],.02,'#14a06c');},.31],
 sattel:[k=>{k.add(ca('sitz',()=>net(sitz,[-.92,.78,-.24],[.08,1.16,.24],.056)),'#a0602f',.3,-.7,0,0,0,0,.8);k.box(.3,.04,.1,'#3a3f4d',-.05,0,0,.015);},.17]};
export const wareGeo=t=>ca('w'+t,()=>{const k=new Kit();WARE[t][0](k);return k.geo();});
export const ware=t=>mk(wareGeo(t));export const wareH=t=>WARE[t][1];
export function palette(t,c){const k=new Kit();for(const z of[-.5,0,.5])k.box(1.5,.07,.3,'#d99a55',0,.1,z,.02);for(const x of[-.6,0,.6])k.box(.14,.11,1.24,'#b87b3c',x,0,0,.02);k.box(1.42,.05,1.16,c,0,.17,0,.02);
  const h=wareH(t),n=Math.min(4,Math.max(2,Math.floor(.95/h)));const lang=t==='lenker'||t==='rohr';for(const x of[-.34,.34])for(const z of lang?[-.3,.3]:[-.29,.29])for(let i=0;i<n-(x>0&&z>0?1:0);i++)k.add(wareGeo(t),null,x,.22+i*h,z,lang&&t==='lenker'?0:0,0,0,lang?.68:.92);return k.mesh();}
// --- Laden
export function gondel(c){const k=new Kit();k.box(3.0,.46,1.0,'#ffffff',0,0,0,.06);k.box(3.04,.1,1.04,c,0,0,0,.03);k.box(3.0,.9,.48,'#ffffff',0,0,-.24,.05);k.box(2.9,.03,.42,'#ffe9d2',0,.465,.25,.01);k.box(2.9,.03,.4,'#ffe9d2',0,.9,-.22,.01);k.box(3.1,1.24,.1,c,0,0,-.52,.05);k.box(3.16,.1,.14,'#ffffff',0,1.22,-.52,.04);return k.mesh();}
export function podest(c){const k=new Kit();k.cyl(1.25,1.32,.2,'#ffffff',0,.1,0,0,0,20);k.cyl(1.1,1.1,.04,c,0,.21,0,0,0,20);k.cyl(.86,.86,.045,'#ffffff',0,.215,0,0,0,20);for(let i=0;i<8;i++){const a=i*Math.PI/4;k.sph(.06,'#fff3b8',Math.cos(a)*1.26,.18,Math.sin(a)*1.26);}return k.mesh();}
export function kassentresen(){const k=new Kit();k.box(2.6,.9,.8,'#ffc21f',0,.05,0,.14);k.box(2.64,.12,.84,'#3a3f58',0,0,0,.04);k.box(2.78,.12,.96,'#ffffff',0,.92,0,.05);k.box(1.15,.03,.55,'#3a3f4d',.45,1.03,.05,.01);
  k.box(.5,.26,.4,'#ff4b2e',-.75,1.04,-.05,.05);k.box(.42,.3,.05,'#1f2430',-.75,1.28,.08,.02,0,.35);k.box(.34,.22,.02,'#7dffd0',-.75,1.33,.1,.01,0,.35);k.cyl(.09,.11,.05,'#3a3f4d',1.15,1.06,-.25);k.sph(.08,'#ffc21f',1.15,1.09,-.25,.85);for(let i=-2;i<=2;i++)k.box(.36,.56,.05,'#ffd45a',i*.48,.24,.4,.05);return k.mesh();}
// --- Fabrik
export function roboter(c,b,x,z){const g=new THREE.Group();b.cyl(.3,.36,.2,'#3a3f4d',x,.1,z);b.cyl(.23,.27,.3,c,x,.35,z);
  const dreh=new THREE.Group();dreh.position.y=.5;g.add(dreh);const k1=new Kit();k1.sph(.2,'#3a3f4d',0,.05,0);k1.rod([0,.1,0],[0,.95,0],.135,c);k1.sph(.17,'#3a3f4d',0,1.0,0);const a1=new THREE.Group();a1.position.y=.05;a1.add(k1.mesh());dreh.add(a1);
  const k2=new Kit();k2.rod([0,0,0],[0,.72,0],.1,c);k2.cyl(.1,.1,.12,'#3a3f4d',0,.8,0);k2.cyl(.03,.05,.16,'#eef1f6',0,.93,0);const a2=new THREE.Group();a2.position.y=1.0;a2.add(k2.mesh());a1.add(a2);
  g.tick=(t,an,ph=0)=>{const w=an?1:.0;dreh.rotation.y=Math.sin(t*2.3+ph)*.35*w;a1.rotation.x=.30+Math.sin(t*3.1+ph)*.10*w;a2.rotation.x=1.55+Math.sin(t*3.7+ph)*.16*w-(an?0:.55);};g.tick(0,false);return g;}
export function station(i,c){// Band bei z=0, Maschine dahinter (z<0), Mensch davor
  const g=new THREE.Group(),k=new Kit(),arme=[];const arm=(x,z,f,ph)=>{const r=roboter(f,k,x,z);r.position.set(x,0,z);g.add(r);arme.push([r,ph]);};
  const tafel=(h,b=2.5)=>{k.box(b,h,.12,c,0,0,-2.35,.05);k.box(b+.12,.12,.2,'#ffffff',0,h,-2.35,.05);};
  if(i===0){tafel(1.7);k.box(2.3,.05,1.5,'#3a3f4d',0,0,-1.45,.02);arm(-.72,-1.45,'#ff8a1f',0);arm(.72,-1.45,'#ff8a1f',2);for(let j=0;j<4;j++)k.cyl(.05,.05,1.3,'#c3ccda',-.5+j*.34,1.05,-2.22,0,0,10);}
  if(i===1){k.box(2.7,2.1,.14,'#ffffff',0,0,-1.25,.05);k.box(2.5,1.85,.06,c,0,.1,-1.17,.03);for(const x of[-1.35,1.35]){k.box(.16,2.2,.16,'#3a3f4d',x,0,-1.1,.05);k.box(.16,2.2,.16,'#3a3f4d',x,0,.82,.05);k.box(.2,.18,2.1,'#ffc21f',x,2.12,-.14,.06);}for(let j=0;j<3;j++){k.cyl(.07,.1,.2,'#3a3f4d',-.75+j*.75,1.45,-1.05,Math.PI/2);k.cyl(.26,.26,.85,['#ff3d7f','#2b9bff','#ffc21f'][j],-.75+j*.75,.44,-1.75);k.cyl(.27,.27,.07,'#ffffff',-.75+j*.75,.87,-1.75);}}
  if(i===2){tafel(1.5);arm(-.5,-1.5,'#9a5cf5',1);for(let j=0;j<3;j++){const x=.35+j*.36;k.rod([x,1.1,-2.2],[x,.4,-2.2],.045,'#3a3f4d');k.rod([x-.14,1.2,-2.2],[x+.14,1.2,-2.2],.05,'#7a4a2c');}}
  if(i===3){tafel(1.6);arm(-.55,-1.5,'#ffc21f',.5);for(let j=0;j<2;j++)for(let q=0;q<2;q++){k.add(ca('rl',()=>reifenGeo(1)),null,.32+j*.72,.5+q*.78,-2.1);k.add(ca('fe#ffc21f',()=>felgeGeo('#ffc21f')),null,.32+j*.72,.5+q*.78,-2.1);}}
  if(i===4){k.box(2.9,.8,1.3,'#1fb57a',0,0,-1.65,.12);k.box(2.96,.1,1.36,'#ffffff',0,.78,-1.65,.05);k.box(2.8,1.5,.45,'#25cf8c',0,.5,-2.35,.12);k.box(1.1,.6,.05,'#1f2430',-.7,1.2,-2.1,.04);k.box(.98,.48,.03,'#7dffd0',-.7,1.26,-2.07,.02);for(let j=0;j<3;j++)k.cyl(.09,.09,.06,['#ff3326','#ffc21f','#ffffff'][j],.3+j*.32,1.5,-2.1,Math.PI/2);k.box(1.5,.06,.72,'#1f2430',0,.88,-1.5,.03);
    const zn=[0,1].map(q=>{const z=new Kit();z.cyl(.085,.085,.3,q?'#2ee6a0':'#ffe14a',0,.15,0,0,0,12);z.cyl(.045,.045,.03,'#ffffff',0,.315,0,0,0,10);const m=new THREE.InstancedMesh(z.geo(),toy,11);m.castShadow=m.receiveShadow=true;m.count=0;m.visible=false;g.add(m);return m;}),zo=[];const mm=new THREE.Matrix4();
    for(let a=0;a<7;a++)for(let b=0;b<3;b++){const q=(a+b)%2,i=zo.filter(x=>x===q).length;zo.push(q);zn[q].setMatrixAt(i,mm.makeTranslation((a-3)*.2,.94,-1.5+(b-1)*.2));}for(const m of zn)m.boundingSphere=new THREE.Sphere(V(0,1,-1.5),1.2);
    g.zellen=n=>{const c=[0,0];for(let i=0;i<n;i++)c[zo[i]]++;zn.forEach((m,q)=>{m.count=c[q];m.visible=c[q]>0;});};
    const p=new Kit();p.box(1.5,.12,.66,'#ff8a1f',0,0,0,.04);p.cyl(.07,.07,.9,'#c3ccda',0,.5,-.1);const pr=p.mesh();pr.position.set(0,1.75,-1.5);g.add(pr);g.presse=pr;}
  const tisch=()=>{k.box(2.6,.12,.8,'#e0a050',0,.74,-1.55,.04);for(const x of[-1.1,1.1])k.box(.3,.74,.66,c,x,0,-1.55,.05);};
  if(i===5){tisch();for(const x of[-.65,.25]){k.box(.66,.42,.07,'#1f2430',x,.95,-1.8,.03);k.box(.58,.34,.02,'#5fe0ff',x,.99,-1.755,.01);k.box(.07,.12,.07,'#1f2430',x,.86,-1.8,.02);}k.box(.34,.2,.3,'#2b6fff',.9,.86,-1.5,.04);k.rod([-.1,.9,-1.35],[.1,.9,-1.25],.03,'#ff3326');}
  if(i===6){tisch();arm(.0,-1.5,'#ff3326',1.5);k.cyl(.2,.2,.04,'#dfe5ee',-.85,.89,-1.5);k.cyl(.2,.2,.04,'#dfe5ee',-.85,.95,-1.5);k.box(.4,.22,.3,'#ffc21f',.9,.86,-1.5,.04);}
  if(i===7){for(const x of[-1.3,1.3]){k.box(.2,1.9,.2,'#ffffff',x,0,-.85,.06);k.box(.2,1.9,.2,'#ffffff',x,0,.85,.06);k.box(.24,.2,1.95,c,x,1.85,0,.07);k.sph(.13,'#2fd06a',x,2.15,.0);}k.box(2.5,.7,.5,c,0,0,-1.5,.08);k.box(.8,.45,.07,'#1f2430',0,.72,-1.5,.03);k.box(.3,.14,.3,'#a0602f',-.85,.7,-1.5,.05);k.box(.3,.14,.3,'#a0602f',.85,.7,-1.5,.05);}
  g.add(k.mesh());g.arme=arme;return g;}
export function kiste(c){const k=new Kit();k.box(.78,.5,.78,c,0,0,0,.05);k.box(.66,.04,.66,'#3a3f4d',0,.48,0,.02);for(const s of[-1,1]){k.box(.84,.12,.07,'#ffffff',0,.46,s*.37,.03);k.box(.07,.12,.84,'#ffffff',s*.37,.46,0,.03);}return k.mesh();}
export function transporter(){const k=new Kit();k.box(3.6,1.9,1.75,'#ffffff',-.5,.35,0,.16);k.box(1.35,1.25,1.7,'#ff4b2e',1.75,.35,0,.2);k.box(.5,.55,1.5,'#9fe3ff',2.16,1.02,0,.1);k.box(3.62,.4,1.78,'#ff4b2e',-.5,.55,0,.05);for(const x of[-1.5,1.5])for(const z of[-.85,.85]){k.cyl(.4,.4,.28,'#343843',x,.4,z,Math.PI/2);k.cyl(.2,.2,.3,'#dfe5ee',x,.4,z,Math.PI/2);}return k.mesh();}
const A=.68,Y=.42;
function rahmen(x,y,z){const az=Math.abs(z);let d=sCap(x,y,z,[.44,.98,0],[.50,.74,0],.062);d=smin(d,sCap(x,y,z,[.47,.84,0],[.06,.44,0],.072,.08),.07);d=smin(d,sCap(x,y,z,[.06,.42,0],[-.28,.44,0],.085,.07),.08);
  d=smin(d,sCap(x,y,z,[-.02,.44,0],[-.16,.80,0],.055),.07);d=smin(d,sCap(x,y,z,[.16,.60,0],[-.14,.76,0],.042),.06);d=smin(d,sCap(x,y,z,[-.1,.79,0],[-.74,.83,0],.045),.06);
  d=smin(d,sCap(x,y,az,[-.2,.44,.10],[-.3,.43,.20],.04),.05);d=smin(d,sCap(x,y,az,[-.3,.43,.20],[-A,Y,.20],.04),.04);d=smin(d,sCap(x,y,az,[-A,Y,.20],[-.58,.80,.14],.032),.04);return smin(d,sCap(x,y,az,[-.58,.80,.14],[-.56,.82,0],.03),.04);}
const sitz=(x,y,z)=>{const yy=y-.935-Math.max(0,-x-.55)*.35-.02*Math.cos((x+.4)*7);return sBox(x,yy,z,-.42,0,0,.40,.062,.135+.03*clamp(-x-.2,0,.4),.055);};
// Das Fatbike besteht aus einzelnen Baugruppen (so wie es in der Fabrik montiert wird)
const BAU={
 rahmen(k,f){k.add(ca('rahmen',()=>net(rahmen,[-.85,.28,-.34],[.64,1.12,.34],.054)),f);},
 gabel(k){for(const s of[-1,1]){k.rod([.49,.86,s*.06],[.52,.84,s*.19],.035,S);k.rod([.52,.86,s*.195],[A,Y,s*.195],.038,S);k.rod([.36,1.25,s*.05],[.34,1.30,s*.22],.024,S);k.rod([.34,1.30,s*.22],[.25,1.29,s*.38],.024,S);k.rod([.28,1.293,s*.31],[.24,1.288,s*.42],.036,'#7a4a2c');k.cyl(.035,.035,.05,M,A,Y,s*.225,Math.PI/2);}k.rod([.44,.98,0],[.37,1.25,0],.036,S);},
 raeder(k,f){for(const x of[A,-A]){k.add(ca('rl',()=>reifenGeo(1)),null,x,Y,0);k.add(ca('fe#ffc21f',()=>felgeGeo('#ffc21f')),null,x,Y,0);}},
 akku(k){k.add(ca('a',akkuGeo),null,-.34,.545,0);},
 elektro(k){k.cyl(.085,.07,.1,S,.56,1.0,0,0,-Math.PI/2);k.sph(.07,'#fff3b8',.60,1.0,0,1,.5);k.box(.05,.06,.14,'#ff3326',-.84,.9,0,.02);k.box(.11,.07,.14,S,.33,1.29,0,.02);k.box(.07,.02,.1,'#5fe0ff',.325,1.355,0,.008);k.rod([.38,1.2,.05],[.46,.95,.085],.012,S);},
 bremse(k){for(const s of[-1,1]){k.rod([.06,.42,s*.12],[.06+s*.13,.42-s*.09,s*.13],.022,M);k.box(.13,.035,.1,S,.06+s*.13,.31-s*.09+.09,s*.2,.015);k.cyl(.035,.035,.05,M,-A,Y,s*.225,Math.PI/2);}k.cyl(.1,.1,.19,S,.06,.42,0,Math.PI/2);k.cyl(.12,.12,.02,M,.06,.42,.13,Math.PI/2);k.cyl(.075,.075,.02,M,-A,Y,.17,Math.PI/2);k.rod([.06,.535,.14],[-A,Y+.07,.165],.013,S2);k.rod([.06,.305,.14],[-A,Y-.07,.165],.013,S2);for(const x of[A,-A]){k.cyl(.13,.13,.012,'#dfe5ee',x,Y,-.165,Math.PI/2);k.box(.09,.07,.05,'#ff3326',x-.06,Y+.1,-.175,.015);}},
 sattel(k){k.add(ca('sitz',()=>net(sitz,[-.92,.78,-.24],[.08,1.16,.24],.056)),'#7a4a2c');const fe=(a,b,x)=>{const g=new THREE.TorusGeometry(.49,.05,6,16,b-a);g.rotateZ(a);g.scale(1,1,2.6);k.add(g,S,x,Y,0);};fe(.5,2.1,-A);fe(.9,2.3,A);},
};
const FOLGE=['rahmen','rahmen','gabel','raeder','akku','elektro','bremse','sattel'];
function bikeGeo(f,ak){const k=new Kit();BAU.rahmen(k,f);for(const t of['gabel','elektro','bremse','sattel'])BAU[t](k);if(ak)BAU.akku(k);return k.geo();}
// Fatbike nach n Arbeitsschritten (1 = roher Rahmen ... 8 = fertig)
export const bikeStufe=(n,f)=>ca('st'+n+(n>1?f:''),()=>{const k=new Kit();BAU.rahmen(k,n>1?f:'#aab4c4');for(let i=2;i<n;i++)BAU[FOLGE[i]](k,f);return k.geo();});
const FELGE=['#ffb52e','#ff5d5d','#f4f4f8','#4aa3ff'];
// Laufrad: 'voll' mit Reifen, 'platt' mit gequetschtem Reifen, 'leer' nur Felge
const radGeo=(fc,art)=>ca('ra'+fc+art,()=>{const k=new Kit();k.add(ca('fe'+fc,()=>felgeGeo(fc)));if(art!=='leer')k.add(ca('rl',()=>reifenGeo(1)),null,0,0,0,0,0,0,art==='platt'?[.9,.9,1.12]:1);return k.geo();});
export class Rad extends THREE.Group{constructor(f){super();const o=this;this.farbe=f;this.fc=FELGE[Math.random()*4|0];this.mitAkku=true;this.rumpf=mk(ca('bk'+f+'true',()=>bikeGeo(f,true)));this.add(this.rumpf);this.w=[];for(const x of[A,-A]){const g=mk(radGeo(this.fc,'voll'));g.position.set(x,Y,0);this.add(g);this.w.push(g);}
    this.ak={get visible(){return o.mitAkku;},set visible(v){if(v!==o.mitAkku){o.mitAkku=v;o.setzeFarbe(o.farbe);}}};}
  platt(){this.w[0].geometry=radGeo(this.fc,'platt');this.rotation.z=-.035;}
  ohneReifen(){this.w[0].geometry=radGeo(this.fc,'leer');}neuReifen(){this.w[0].geometry=radGeo(this.fc,'voll');}
  setzeFarbe(f){this.farbe=f;this.rumpf.geometry=ca('bk'+f+this.mitAkku,()=>bikeGeo(f,this.mitAkku));}
  rollen(d){for(const w of this.w)w.rotation.z-=d/.42;}}
export const RADF=['#f0372a','#1f73f5','#ffae00','#12b886','#7c3cf2','#2b2f3a','#ff7a3a'];
export function scheinGeo(){const k=new Kit();k.add(fasenBox(.42,.085,.24,.022),'#3ccb6c',0,.0425,0);k.add(new THREE.BoxGeometry(.11,.09,.246),'#effff2',0,.043,0);k.add(new THREE.CircleGeometry(.05,8).rotateX(-Math.PI/2),'#279a4d',0,.0905,0);return k.geo();}
// --- Regal mit Reifen
export function reifenRegal(){const k=new Kit();for(const z of[-1.35,0,1.35])for(const x of[-.3,.3])k.box(.1,2.35,.1,'#ff9f2e',x,0,z,.03);
  for(const y of[.18,1.0,1.82]){k.box(.07,.07,2.75,'#ffbe5c',.3,y,0,.02);k.box(.07,.07,2.75,'#ffbe5c',-.3,y,0,.02);}
  const r=ca('rl',()=>reifenGeo(1));for(const y of[.18,1.0,1.82])for(let i=0;i<8;i++){const z=-1.14+i*.327-(i>3?-.0:.0);if(Math.abs(z)<.06)continue;k.add(r,null,0,y+.43,z,0,0,i);}return k.mesh();}
export function tresen(){const k=new Kit();k.box(3.3,1.0,.85,'#7c3cf2',0,.05,0,.16);k.box(3.34,.12,.9,'#3a3f58',0,0,0,.04);k.box(3.55,.13,1.05,'#ffffff',0,1.05,0,.06);for(let i=-2;i<=2;i++)k.box(.44,.66,.05,'#9a62ff',i*.6,.24,.42,.06);
  k.box(.62,.06,.4,'#e6e9f0',-.9,1.18,-.1,.03);k.box(.06,.25,.06,'#9aa3b5',-.9,1.2,-.15,.02);k.box(.72,.46,.07,S,-.9,1.38,-.12,.04,0,-.12);k.box(.64,.38,.02,'#7fd8ff',-.9,1.42,-.165,.01,0,-.12);
  k.cyl(.11,.13,.05,S2,1.0,1.2,.12);k.sph(.1,'#ffc93c',1.0,1.23,.12,.85);k.sph(.022,S,1.0,1.325,.12);k.box(.4,.05,.3,'#ff5d5d',.25,1.18,.05,.02,.2);k.box(.36,.03,.27,'#ffffff',.25,1.23,.05,.01,.2);return k.mesh();}
export function hebebuehne(c){const k=new Kit();k.box(2.5,.12,1.05,S2,0,0,0,.05);k.box(2.36,.05,.92,c,0,.1,0,.03);k.cyl(.13,.16,.3,M,-.1,.28,0);k.box(1.0,.09,.42,S,-.02,.4,0,.04);for(const x of[-.3,.24])for(const z of[-.24,.24])k.box(.1,.16,.06,c,x,.44,z,.02);return k.mesh();}
export function werkbank(){const k=new Kit();k.box(2.6,.13,.85,'#e0a15a',0,.9,0,.05);for(const x of[-1.1,1.1]){k.box(.34,.9,.7,'#f0372a',x*.94,0,0,.05);for(let i=0;i<3;i++){k.box(.28,.2,.03,'#ff7468',x*.94,.1+i*.26,.35,.02);k.box(.14,.035,.03,'#ffffff',x*.94,.19+i*.26,.37,.01);}}
  k.box(.55,.26,.3,'#1f73f5',-.7,1.03,.05,.06);k.rod([-.85,1.36,.05],[-.55,1.36,.05],.025,M);k.box(.24,.18,.2,S2,.75,1.03,0,.04);k.box(.3,.09,.09,M,.75,1.2,0,.03);k.box(.3,.09,.09,M,.75,1.2,.14,.03);k.rod([.05,1.06,.1],[.4,1.06,.2],.03,M);k.cyl(.09,.09,.18,'#ffc93c',.1,1.12,-.2);return k.mesh();}
export function schreibtisch(){const k=new Kit();k.box(2.0,.12,.85,'#ffffff',0,.86,0,.05);for(const x of[-.82,.82])k.box(.26,.88,.74,'#7c3cf2',x,0,0,.05);k.box(1.5,.5,.06,'#9a62ff',0,.3,-.3,.03);
  for(const x of[-.42,.3]){k.box(.66,.44,.06,S,x,1.08,-.2,.03);k.box(.58,.36,.02,x<0?'#5fe0ff':'#7dffb0',x,1.12,-.165,.01);k.box(.08,.14,.08,S,x,.96,-.2,.02);}for(let i=0;i<4;i++)k.box(.07,.06+i*.055,.01,'#1fae57',.14+i*.11,1.15,-.15,.003);
  k.box(.6,.035,.2,'#dfe5ee',-.1,.98,.2,.015);k.cyl(.07,.06,.13,'#ff4b2e',.78,1.04,.12);k.box(.3,.06,.22,'#ffae00',-.78,.98,.1,.02,.2);return k.mesh();}
export function werkzeugwand(){const k=new Kit();k.box(2.9,1.35,.07,'#fff4de',0,0,0,.04);k.box(3.05,.09,.1,'#ff9f2e',0,-.05,0,.03);k.box(3.05,.09,.1,'#ff9f2e',0,1.32,0,.03);
  const z=.09;k.rod([-1.2,.3,z],[-1.2,.95,z],.045,M);k.add(new THREE.TorusGeometry(.1,.045,8,16,Math.PI*1.45),M,-1.2,1.05,z,0,0,-.95);k.rod([-.8,.3,z],[-.8,.8,z],.055,'#f0372a');k.box(.36,.17,.12,S2,-.8,.84,z,.04);
  k.rod([-.35,.72,z],[-.35,1.1,z],.028,M);k.rod([-.35,.34,z],[-.35,.66,z],.065,'#ffae00');k.rod([-.05,.72,z],[-.05,1.1,z],.028,M);k.rod([-.05,.34,z],[-.05,.66,z],.065,'#12b886');k.add(new THREE.TorusGeometry(.24,.05,10,28),S,.42,.75,z);k.add(new THREE.TorusGeometry(.16,.03,10,28),M,.42,.75,z);
  k.rod([.85,.25,z],[.98,.7,z],.045,'#1f73f5');k.rod([1.15,.25,z],[1.02,.7,z],.045,'#1f73f5');k.rod([.98,.7,z],[1.07,1.0,z],.045,M);k.rod([1.02,.7,z],[.93,1.0,z],.045,M);return k.mesh();}
export function akkuMaschine(){const k=new Kit();k.box(1.5,.85,2.2,'#12b886',0,0,0,.14);k.box(1.56,.1,2.26,'#ffffff',0,.82,0,.05);k.box(.72,1.15,2.0,'#20d79b',-.42,.9,0,.14);k.box(.06,.5,1.0,S,-.05,1.3,.3,.04);k.box(.03,.4,.88,'#7fffd0',-.02,1.35,.3,.02);
  for(let i=0;i<3;i++)k.cyl(.07,.07,.06,['#ff5d5d','#ffc93c','#ffffff'][i],-.03,1.6-i*.22,-.55,0,Math.PI/2);k.cyl(.16,.2,.3,'#ffffff',-.42,2.15,-.55);k.cyl(.16,.2,.3,'#ffffff',-.42,2.15,.55);k.box(.55,.05,1.9,S2,.42,.92,0,.02);return k.mesh();}
export function pflanze(g=1){const k=new Kit();k.cyl(.3*g,.22*g,.5*g,'#ffffff',0,.25*g,0);k.cyl(.27*g,.27*g,.03,'#6b4630',0,.5*g,0);
  const l=ca('blatt',()=>{const g=new THREE.SphereGeometry(1,8,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=.5+.52*p.getY(i);p.setXYZ(i,p.getX(i)*.175,y,p.getZ(i)*.035+.35*(y-.1)*(y-.1)+Math.abs(p.getX(i))*.03);}g.computeVertexNormals();return g;});
  for(let i=0;i<10;i++){const a=i*2.4;k.add(l,['#2fae62','#3cc474','#259a55'][i%3],0,.48*g,0,a,.12+.55*(i/11),0,g*(1.15-.35*i/11));}return k.mesh();}

// --- Pflanzen draussen: weiche Kronen, unten dunkler, oben heller
const verlauf=(g,u,o,y0,y1)=>{const a=new THREE.Color(u),b=new THREE.Color(o),c=new THREE.Color(),p=g.attributes.position,l=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){c.copy(a).lerp(b,sst(y0,y1,p.getY(i)));l[i*3]=c.r;l[i*3+1]=c.g;l[i*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(l,3));return g;};
const kugeln=(l,k)=>(x,y,z)=>{let d=9;for(const q of l)d=smin(d,sSph(x,y,z,...q),k);return d;};
const KRONE=[[[0,2.2,0,.92],[.68,1.85,.25,.66],[-.62,1.95,.3,.68],[.1,1.8,-.65,.66],[.05,2.75,.05,.62],[-.1,1.7,.7,.55]],[[0,1.95,0,.95],[.5,2.5,.1,.62],[-.55,2.35,-.1,.66],[0,3.0,0,.55],[.2,1.75,.65,.6],[-.3,1.75,-.55,.6]]];
const GRUEN=[['#2f9a4a','#86dd5f'],['#2a9a56','#6fdc7c'],['#4aa83a','#b4e65a'],['#e0568f','#ffc2dc']];
export const baum=(k,x,z,g,v,ry=0)=>{k.cyl(.13*g,.24*g,1.5*g,'#9a6a45',x,.6*g,z,0,0,10);if(v===4){for(const[y,r,h]of[[.75,1.05,1.3],[1.5,.85,1.2],[2.25,.6,1.1]]){const q=ca('ta'+y,()=>verlauf(new THREE.ConeGeometry(r,h,12,2).translate(0,y+h/2,0),'#1f7a50','#4fc07a',y,y+h));k.add(q,null,x,0,z,ry,0,0,g);}return;}
  const f=ca('kr'+v,()=>verlauf(net(kugeln(KRONE[v%2],.3),[-1.6,.9,-1.6],[1.7,3.8,1.6],.2),...GRUEN[v],1.2,3.1));k.add(f,null,x,0,z,ry,0,0,g);};
export const busch=(k,x,z,g=1,v=0)=>{k.add(ca('bu'+v,()=>verlauf(net(kugeln([[0,.3,0,.42],[.42,.24,.06,.3],[-.4,.25,.02,.32],[.08,.26,.34,.28]],.14),[-.85,-.1,-.55],[.85,.85,.75],.12),...GRUEN[v],0,.75)),null,x,-.14,z,x*1.7,0,0,g);};
export const blume=(k,x,z,f,g=1)=>{k.add(ca('bs',()=>new THREE.ConeGeometry(.022,.24,4).translate(0,.12,0)),'#3f9c3a',x,-.14,z,0,0,0,g);k.add(ca('bb',()=>new THREE.IcosahedronGeometry(.075,0).scale(1,.6,1)),f,x,-.14+.26*g,z,x,0,0,g);k.add(ca('bm',()=>new THREE.OctahedronGeometry(.035,0)),'#ffd21a',x,-.14+.3*g,z,0,0,0,g);};
