"use strict";
// ##### TEIL 3: ECHT BAUEN #####
// Alle Bauteile sind eigene 3D-Modelle, einzeln gerendert mit derselben Parallel-Kamera (Ordner teil3).
// Deshalb lassen sie sich hier wie echte Teile beliebig kombinieren. x laeuft von Gruppe zu Gruppe, y nach hinten, z nach oben, alles in cm.
const EX=[.88982,-.45632],OB=[.34314,.66913,.65918];
const SP=(x,y,z=0)=>[x*EX[0]+y*EX[1],-(x*OB[0]+y*OB[1]+z*OB[2])];
const ZT={21700:{p:2.2,h:7,ah:5,a:10,kg:.07,n:'21700 · 5 Ah'},18650:{p:2,h:6.5,ah:2.5,a:20,kg:.046,n:'18650 · 2,5 Ah'}};
const RAD={10:'36',13:'48',14:'52'},VZ=3.55;
const KFARB=['#1c1d20','#d9d9d2','#c9541a','#dfb51c','#1f8a35','#2355b8','#6a2f9c'];
const kfarbe=(k,S)=>k===0?KFARB[0]:k===S?'#c41414':KFARB[1+(k-1)%6];
const knick=k=>['schwarze','weiße','orange','gelbe','grüne','blaue','violette'][k?1+(k-1)%6:0];
const IMPULS=['4 ms','7 ms','12 ms'],NICKEL=['0,10 mm','0,15 mm','0,20 mm'];
const SPRITES={"z21700_10":[64.0,322.9,128,369],"z21700_11":[64.0,322.9,128,369],"z21700_12":[64.0,322.9,128,369],"z21700_00":[64.0,322.9,128,369],"z21700_01":[64.0,322.9,128,369],"z21700_02":[64.0,322.9,128,369],"z18650_10":[56.0,297.0,112,337],"z18650_11":[56.0,297.0,112,337],"z18650_12":[56.0,297.0,112,337],"z18650_00":[56.0,297.0,112,337],"z18650_01":[56.0,297.0,112,337],"z18650_02":[56.0,297.0,112,337],"h21700":[91.0,97.9,182,167],"n21700_02":[113.1,129.7,166,170],"n21700_12":[113.4,174.3,284,214],"n21700_03":[173.2,217.3,226,257],"n21700_13":[173.5,263.0,344,303],"n21700_04":[233.4,305.5,286,345],"n21700_14":[233.6,351.1,404,391],"n21700_05":[293.5,393.7,347,434],"n21700_15":[286.7,439.3,450,479],"h18650":[83.0,91.9,166,154],"n18650_02":[107.4,121.1,160,161],"n18650_12":[108.0,161.7,268,202],"n18650_03":[162.8,201.3,216,241],"n18650_13":[162.4,242.9,322,283],"n18650_04":[217.1,281.4,270,321],"n18650_14":[217.7,323.0,378,363],"n18650_05":[271.5,361.6,324,402],"n18650_15":[272.1,403.2,432,443],"punkte":[26.0,19.0,52,39],"stifte":[110.0,527.8,259,536],"b10_20":[164.1,515.3,859,515],"b10_30":[164.1,515.3,859,515],"s10":[87.0,61.9,174,106],"b13_20":[164.1,515.3,859,515],"b13_30":[164.1,515.3,859,515],"s13":[107.0,69.9,214,122],"b14_20":[164.1,515.3,859,515],"b14_30":[164.1,515.3,859,515],"s14":[113.0,72.9,226,127],"v21700":[77.0,30.9,169,100],"o21700_1":[91.0,345.0,182,168],"o21700_0":[91.0,345.0,182,168],"v18650":[70.0,30.9,154,94],"o18650_1":[83.0,318.3,166,155],"o18650_0":[83.0,318.3,166,155],"f10_3":[0,0,612,400,24],"f13_4":[0,0,764,491,24],"f10_2":[0,0,599,366,24],"f14_3":[0,0,799,474,24],"f10_4":[0,0,623,436,24],"f13_2":[0,0,740,421,24],"f13_5":[0,0,777,527,24],"f14_2":[0,0,787,438,24],"f13_3":[0,0,752,455,24],"f14_5":[0,0,823,544,24],"f10_5":[0,0,635,472,24],"f14_4":[0,0,811,509,24],"matte":[0,0,1000,1000]};
let BI=null,LADEN=null;
function bilderLaden(fort){if(LADEN)return LADEN;let n=0;const w=Object.keys(SPRITES);
  LADEN=Promise.all(w.map(k=>new Promise((ok,nein)=>{const i=new Image;i.onload=()=>{fort&&fort(++n/w.length);ok([k,i])};i.onerror=nein;i.src='teil3/'+k+'.webp'}))).then(l=>{BI=Object.fromEntries(l);
    // Nickelband in drei Helligkeiten, damit nicht jedes gleich spiegelt
    for(const k of w)if(/^n\d/.test(k))for(const[q,a]of[[1,'rgba(255,255,255,.20)'],[2,'rgba(10,20,30,.20)']]){const c=document.createElement('canvas'),b=BI[k];c.width=b.width;c.height=b.height;const g=c.getContext('2d');g.drawImage(b,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=a;g.fillRect(0,0,c.width,c.height);BI[k+'#'+q]=c}
    return BI}).catch(e=>{LADEN=null;throw e});return LADEN}

// ===== WERKBANK: zeichnet den Akku aus den Einzelteilen =====
function werkbank(feld,b){
  const c=document.createElement('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;border-radius:12px;touch-action:none';feld.innerHTML='';feld.append(c);const g=c.getContext('2d');
  const W={c,b,voll:0,seite:0,oben:false,baender:[],punkte:new Set,kabel:[],lose:0,dick:[],bms:null,stecker:0,stift:null,fall:null,marke:null,cam:{x:0,y:0,s:12},ziel:null,extra:null};
  let muster=null,schmutz=true,bw=0,bh=0,dp=1;
  const zt=()=>ZT[b.gr],p=()=>zt().p,H=()=>zt().h;
  const bild=(n,x,y,z=0,q)=>{const m=SPRITES[n],i=BI[q&&BI[n+'#'+q]?n+'#'+q:n],[u,v]=SP(x,y,z),s=W.cam.s;g.drawImage(i,(u-m[0]/60-W.cam.x)*s+bw/2,(v-m[1]/60-W.cam.y)*s+bh/2,m[2]/60*s,m[3]/60*s)};
  W.auf=(x,y,z=0)=>{const[u,v]=SP(x,y,z);return[(u-W.cam.x)*W.cam.s+bw/2,(v-W.cam.y)*W.cam.s+bh/2]};
  W.schirm=(x,y,z)=>{const r=c.getBoundingClientRect(),[u,v]=W.auf(x,y,z);return[u+r.left,v+r.top]};
  // Kamera: rahmt Punkte ein. o/u: Platz fuer Beschriftung
  W.rahme=(pts,sofort,o=16,u=16)=>{mass();let a=1e9,d=-1e9,e=1e9,f=-1e9;for(const q of pts){const[x,y]=SP(...q);a=Math.min(a,x);d=Math.max(d,x);e=Math.min(e,y);f=Math.max(f,y)}
    const s=Math.min((bw-20)/(d-a),(bh-o-u)/(f-e),44),z={x:(a+d)/2,y:(e+f)/2+(u-o)/2/s,s};if(sofort||ruhig){W.cam=z;W.ziel=null}else W.ziel=z;W.neu()};
  W.alles=(sofort,mitBms)=>{const x=(b.S-1)*p()+1.2,y=(b.Q-1)*p()+1.2,l=[[-1.2,-1.2,0],[x,-1.2,0],[-1.2,y,H()],[x,y,H()],[-1.2,-1.2,H()]];if(mitBms){const o=W.bmsOrt();l.push([o[0],o[1],0],[o[0]+13,o[1],0])}W.rahme(l,sofort,mitBms?14:46,14)};
  W.gruppe=(i,sofort,br=2.3)=>{const q=p(),y=(b.Q-1)*q;W.rahme([[(i-br)*q,-1.4,H()-3.5],[(i+br)*q,-1.4,H()-3.5],[(i-br)*q,y+1.4,H()],[(i+br)*q,y+1.4,H()],[i*q,-1.4,0]],sofort,54,10)};
  W.bmsOrt=()=>[Math.max(0,(b.S-1)*p()/2-5.6),-12.6];
  // Anschlusspunkte der Messkabel: ungerade liegen oben, gerade unten
  W.knoten=k=>{const q=p(),S=b.S,oben=k%2===1;const x=k===0?0:k===S?(S-1)*q:(k-.5)*q;return{x,y:oben?-.5:-1.12,z:oben?H()+.08:.42,oben}};
  function mass(){const r=feld.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,3);if(r.width!==bw||r.height!==bh||d!==dp){bw=r.width;bh=r.height;dp=d;c.width=bw*d;c.height=bh*d;schmutz=true}}
  function boden(){const s=W.cam.s,k=s/40;if(!muster)muster=g.createPattern(BI.matte,'repeat');const[ox,oy]=W.auf(0,0,0);g.save();g.transform(EX[0]*k,-OB[0]*k,-EX[1]*k,OB[1]*k,ox,oy);g.fillStyle=muster;const w=Math.max(bw,bh)*2.4/k;g.fillRect(-w,-w,2*w,2*w);g.restore();
    const l=g.createRadialGradient(bw*.4,bh*.35,10,bw/2,bh/2,Math.max(bw,bh)*.8);l.addColorStop(0,'rgba(190,215,230,.10)');l.addColorStop(.5,'rgba(10,16,20,.12)');l.addColorStop(1,'rgba(5,9,12,.72)');g.fillStyle=l;g.fillRect(0,0,bw,bh)}
  function schatten(x0,y0,x1,y1,st=.6){g.save();g.shadowColor=`rgba(0,0,0,${st})`;g.shadowBlur=W.cam.s*1.5*dp;g.shadowOffsetX=W.cam.s*.7*dp;g.shadowOffsetY=W.cam.s*.35*dp;g.fillStyle='#0b1013';g.beginPath();for(const[x,y]of[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])g.lineTo(...W.auf(x,y,0));g.fill();g.restore()}
  // Kabel als runder Schlauch: Schatten, dunkler Rand, Farbe, Glanz
  function schlauch(pts,r,f){const l=pts.map(q=>W.auf(...q)),s=W.cam.s,zug=(dx,dy)=>{g.beginPath();g.moveTo(l[0][0]+dx,l[0][1]+dy);for(let i=0;i<l.length-1;i++){const a=l[Math.max(0,i-1)],m=l[i],n=l[i+1],e=l[Math.min(l.length-1,i+2)];g.bezierCurveTo(m[0]+(n[0]-a[0])/6+dx,m[1]+(n[1]-a[1])/6+dy,n[0]-(e[0]-m[0])/6+dx,n[1]-(e[1]-m[1])/6+dy,n[0]+dx,n[1]+dy)}g.stroke()};
    g.lineCap='round';g.lineJoin='round';const w=Math.max(1.7,2*r*s);g.strokeStyle='rgba(0,0,0,.38)';g.lineWidth=w*1.25;zug(w*.4,w*.45);g.strokeStyle='#07090b';g.lineWidth=w*1.12;zug(0,0);g.strokeStyle=f;g.lineWidth=w*.84;zug(0,0);g.strokeStyle='rgba(255,255,255,.38)';g.lineWidth=w*.2;zug(-w*.13,-w*.17)}
  const lot=(x,y,z,r=.2)=>{const[u,v]=W.auf(x,y,z),q=Math.max(2.2,r*W.cam.s),h=g.createRadialGradient(u-q*.3,v-q*.4,q*.1,u,v,q);h.addColorStop(0,'#fff');h.addColorStop(.45,'#b8bec2');h.addColorStop(1,'#565d62');g.fillStyle=h;g.beginPath();g.ellipse(u,v,q,q*.78,0,0,7);g.fill()};
  function lasche(k){const n=W.knoten(k),br=k===0||k===b.S?.55:.8,f=(x,z)=>W.auf(n.x+x,-1.13,z);g.beginPath();for(const[x,z]of[[-br,0],[br,0],[br,.72],[-br,.72]])g.lineTo(...f(x,z));g.closePath();const a=f(-br,.7),e=f(br,0),h=g.createLinearGradient(...a,...e);h.addColorStop(0,'#eef0ee');h.addColorStop(.5,'#a9aeac');h.addColorStop(1,'#d4d7d3');g.fillStyle=h;g.fill();g.strokeStyle='#5d6562';g.lineWidth=.7;g.stroke()}
  // BMS liegt auf der Isolierplatte, Messkabel laufen gebuendelt an der Kante, Kaptonband haelt alles
  function aufkleben(){const S=b.S,q=p(),h=H(),z=h+.2,X=(S-1)*q,x=X/2-6.5,y=(b.Q-1)*q/2-3;
    for(let k=0;k<=S;k++){const n=W.knoten(k),e=x+5.625+(k-S/2)*.25;schlauch([[n.x,n.y,n.oben?h-.1:n.z],[n.x+(e-n.x)*.05,-1.35,h*.8],[n.x+(e-n.x)*.45,-1.3,h-.5+(k%4)*.1],[e,-1.2,h-.1],[e,-.75,z+.05]],.075,kfarbe(k,S))}
    schatten3(x,y,x+13,y+6,z);bild(`b${S}_${W.bms}`,x,y,z);bild('s'+S,x+5.625,y+5.45,z+.45);
    for(const u of[x+1.1,x+11.7]){g.beginPath();for(const[a,c]of[[u-.55,y-1],[u+.55,y-1],[u+.55,y+7],[u-.55,y+7]])g.lineTo(...W.auf(a,c,z+.35));g.closePath();const l=g.createLinearGradient(...W.auf(u,y-1,z),...W.auf(u,y+7,z));l.addColorStop(0,'rgba(205,120,20,.78)');l.addColorStop(.45,'rgba(255,196,90,.62)');l.addColorStop(1,'rgba(190,100,12,.8)');g.fillStyle=l;g.fill();g.strokeStyle='rgba(120,60,5,.5)';g.lineWidth=.8;g.stroke()}}
  function schatten3(x0,y0,x1,y1,z){g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=8*dp;g.shadowOffsetY=3*dp;g.fillStyle='#123';g.beginPath();for(const[x,y]of[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])g.lineTo(...W.auf(x,y,z));g.fill();g.restore()}
  function malen(){const S=b.S,Q=b.Q,q=p(),h=H(),gr=b.gr;g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,bw,bh);boden();if(W.nurFertig){const n=`f${S}_${Q}`,m=SPRITES[n],k=m[4]||24,s=W.cam.s*W.nurFertig.gr;g.globalAlpha=W.nurFertig.a;g.drawImage(BI[n],bw/2-m[2]/k*s/2,bh/2-m[3]/k*s/2+6,m[2]/k*s,m[3]/k*s);g.globalAlpha=1;return}
    schatten(-1.1,-1.1,(S-1)*q+1.1,(Q-1)*q+1.1);
    const drin=(i,j)=>i*Q+j<W.voll;
    for(let j=Q-1;j>=0;j--)for(let i=S-1;i>=0;i--){const x=i*q,y=j*q;bild('h'+gr,x,y);if(drin(i,j)){const pol=(i%2===0)!==!!W.seite;bild(`z${gr}_${+pol}${(i*7+j*3)%3}`,x,y);bild('v'+gr,x,y)}}
    if(W.fall)for(const f of W.fall)if(f.z>=0){bild(`z${gr}_${+f.pol}${f.v}`,f.i*q,f.j*q,f.z)}
    if(W.oben){for(let j=Q-1;j>=0;j--)for(let i=S-1;i>=0;i--)bild(`o${gr}_${+((i%2===0)!==!!W.seite)}`,i*q,j*q);
      if(W.laschen)for(let k=0;k<=S;k+=2)lasche(k);
      for(const[a,e]of[...W.baender].reverse()){bild(`n${gr}_${+(e>a)}${Q}`,a*q,0,h+.055,(a>>1)%3);}
      for(const k of W.punkte){const[i,j]=k.split('_');bild('punkte',i*q,j*q,h+.08)}}
    if(W.bmsAuf){W.extra&&W.extra(g,W);aufkleben();if(W.marke||W.stift);return}
    if(W.bms){const[x,y]=W.bmsOrt(),n=`b${S}_${W.bms}`;schatten(x,y,x+13,y+6,.5);bild(n,x,y);W.pad=t=>[x+{B:.75,C:10.9,P:12.1}[t],y+.85,.3];
      const sx=k=>x+5.625+(k-S/2)*.25,st=W.stecker,sy=y+5.45+(1-st)*1.75,sz=st?.45:0;
      const zug=k=>{const n=W.knoten(k),f=kfarbe(k,S),x0=sx(k),y0=sy+.3,m=-3.0-(k%5)*.12;if(!n.oben){schlauch([[x0,y0,sz+.25],[x0+(n.x-x0)*.12,y0+.9,.35],[x0+(n.x-x0)*.6,m+.5,.2],[n.x+(x0>n.x?.5:-.5),-1.7,.25],[n.x,n.y-.05,n.z]],.075,f);lot(n.x,n.y-.05,n.z,.17)}
        else{schlauch([[x0,y0,sz+.25],[x0+(n.x-x0)*.15,y0+1,.6],[x0+(n.x-x0)*.75,m+.7,1.6],[n.x+(x0>n.x?.2:-.2),-1.75,h*.55],[n.x,-1.35,h-.3],[n.x,n.y,n.z+.05]],.075,f);lot(n.x,n.y,n.z,.2)}};
      for(let k=0;k<=S;k++)if(!W.kabel.includes(k)&&W.lose)schlauch([[sx(k),sy+.3,sz+.25],[sx(k)+.1,sy+.9,.3],[sx(k)+1.2+k*.12,sy+1.6-k*.03,.2],[sx(k)+3+k*.18,sy+1.3-k*.1,.1]],.075,kfarbe(k,S));
      for(const k of W.kabel)zug(k);
      if(W.lose)bild('s'+S,x+5.625,sy,sz);
      const di=(t,l,f)=>{schlauch(l,.23,f);const o=W.pad(t[0]);lot(o[0],o[1],o[2],.42)};
      if(W.dick.includes('B-')){const o=W.pad('B');di('B',[[o[0],o[1],.35],[o[0]-.4,o[1]-1.2,.8],[o[0]-3,o[1]-1.2,.4],[Math.min(-2.6,x-3),-7,.3],[-2.2,-2.6,.3],[-.55,-1.25,.4]],'#1d4fb0');lot(-.5,-1.15,.42,.3)}
      if(W.dick.includes('P-')){const o=W.pad('P');di('P',[[o[0],o[1],.35],[o[0]+.6,o[1]-1.4,.8],[o[0]+4,o[1]-1.6,.4],[o[0]+15,o[1]-1,.3]],'#17181b')}
      if(W.dick.includes('C-')){const o=W.pad('C');di('C',[[o[0],o[1],.35],[o[0]-.2,o[1]-1.6,.8],[o[0]+1.6,o[1]-4,.4],[o[0]+4,o[1]-14,.3]],'#17181b')}
      if(W.dick.includes('B+')){const n=W.knoten(S),X=(S-1)*q;schlauch([[X+.4,n.oben?-.3:-1.2,n.oben?h+.15:.45],[X+1.8,-1.2,n.oben?h*.8:.6],[X+3.2,-3,1.2],[X+6,-6,.4],[X+16,-9,.3]],.23,'#c41414');lot(X+.35,n.oben?-.3:-1.15,n.oben?h+.1:.42,.32)}}
    if(W.marke)for(const m of W.marke){const[u,v]=W.auf(m[0],m[1],m[2]),t=1+Math.sin(performance.now()/180)*.09;g.strokeStyle='#FFD23F';g.lineWidth=3.5;g.beginPath();g.arc(u,v,(m[3]||17)*t,0,7);g.stroke();g.lineWidth=1.5;g.globalAlpha=.5;g.beginPath();g.arc(u,v,(m[3]||17)*t+6,0,7);g.stroke();g.globalAlpha=1}
    if(W.stift)bild('stifte',...W.stift);
    if(W.extra)W.extra(g,W)}
  let an=true;W.neu=()=>{schmutz=true};W.aus=()=>{an=false};
  (function r(){if(!an||!c.isConnected)return;mass();if(W.ziel){const z=W.ziel,a=W.cam;let d=0;for(const k of['x','y','s']){a[k]+=(z[k]-a[k])*.16;d+=Math.abs(z[k]-a[k])}if(d<.02){W.cam={...z};W.ziel=null}schmutz=true}
    if(W.fall){let l=false;for(const f of W.fall)if(f.warte>0){f.warte--;l=true}else if(f.z>0){f.v2=(f.v2||0)+.035;f.z=Math.max(0,f.z-f.v2);l=true}if(!l){const f=W.fallEnde;W.fall=null;W.fallEnde=null;f&&f()}schmutz=true}
    if(W.marke||W.lebt)schmutz=true;if(schmutz&&bw){schmutz=false;malen()}requestAnimationFrame(r)})();
  // Tippen: naechster Punkt aus einer Liste
  W.tippe=(liste,f,weite=34)=>{c.onpointerdown=e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let bd=weite,bi=-1;liste().forEach((q,i)=>{const[u,v]=W.auf(...q),d=Math.hypot(u-x,v-y);if(d<bd){bd=d;bi=i}});if(bi>=0)f(bi)};c.style.cursor='pointer'};
  W.ruhe=()=>{c.onpointerdown=null;c.style.cursor=''};
  mass();return W}

// ===== RECHNEN =====
const daten=b=>{const z=ZT[b.gr];return{v:b.S*3.6,voll:b.S*4.2,ah:b.Q*z.ah,wh:b.S*3.6*b.Q*z.ah,n:b.S*b.Q,kg:b.S*b.Q*z.kg,a:b.Q*z.a,l:b.S*z.p,br:b.Q*z.p,h:z.h}};
const bmsA=b=>daten(b).a>=30?30:20;
const schluessel=b=>`${b.gr}-${b.S}-${b.Q}`;
function urteil(b){const d=daten(b);
  if(b.S===14)return'<b>52 Volt:</b> Voll sind es 58,8 V. Viele 48-V-Räder vertragen das nicht! Nur bauen, wenn die Motorsteuerung dafür freigegeben ist.';
  if(d.a<30&&b.gr==='21700')return`Klein und leicht. Die Zellen liefern zusammen aber nur etwa ${d.a} A, also brauchst du ein BMS mit 20 A.`;
  if(d.wh>900)return`${Math.round(d.wh)} Wh, das ist viel Reichweite. Aber ${komma(d.kg,1)} kg Zellen und ${Math.round(d.br)} cm Breite passen kaum in ein übliches Fatbike-Gehäuse.`;
  if(b.S===10)return'<b>36 Volt:</b> typisch für Stadträder und leichtere Umbauten. An einem 48-V-Fatbike würde die Steuerung sofort „leer“ melden.';
  if(b.gr==='18650')return'18650 mit 2,5 Ah sind starke Zellen, aber für viel Reichweite brauchst du viele davon.';
  return b.Q===3?'<b>13S3P</b> mit 21700: der Klassiker fürs 48-V-Fatbike, rund 15 Ah.':'48 V passt zu den meisten Fatbikes.'}

// ===== STARTSEITE TEIL 3 =====
function seite3(){const s=stand.sammlung||{},n=Object.keys(s).length,b=stand.bau;
  const zelle=(gr,S,Q)=>{const k=`${gr}-${S}-${Q}`,st=s[k];return`<button class="fach ${st?'hat':''}" data-bau="${k}" aria-label="${S}S${Q}P">${st?`<img src="teil3/f${S}_${Q}.webp" alt="">`:''}<b>${S}S${Q}P</b>${st?`<i>${'★'.repeat(st)}</i>`:''}</button>`};
  return`<div class="held"><img src="teil3/held.webp" alt="Punktschweißen auf Nickelband"><div><b>Echt bauen</b>Zellen, Nickelband, BMS: Du baust Fatbike-Akkus aus einzelnen Teilen.</div></div>
  ${b&&b.step?`<button id="weiter">Weiterbauen: ${b.S}S${b.Q}P, Schritt ${b.step+1} von ${SCHRITTE.length}</button><button class="leise" id="neubau">Neuen Akku planen</button>`:'<button id="neubau">Akku planen und bauen</button>'}
  <div class="karte dunkel"><b class="t" style="font-size:21px">Deine Akkus: ${n} von 24</b>${[21700,18650].map(gr=>`<p>Zelle ${ZT[gr].n}</p><div class="regal">${[10,13,14].map(S=>[2,3,4,5].map(Q=>zelle(gr,S,Q)).join('')).join('')}</div>`).join('')}</div>`}
function seite3knoepfe(){const w=$('#weiter');if(w)w.onclick=()=>{T.klick();werkstatt()};$('#neubau').onclick=()=>{T.klick();stand.bau={gr:'21700',S:13,Q:3,step:0,f:0};merke();werkstatt()};
  $$('[data-bau]').forEach(k=>k.onclick=()=>{T.klick();const[gr,S,Q]=k.dataset.bau.split('-');const los=()=>{stand.bau={gr,S:+S,Q:+Q,step:0,f:0};merke();werkstatt()};
    if(k.classList.contains('hat'))datenblatt({gr,S:+S,Q:+Q},stand.sammlung[k.dataset.bau],los);else los()})}
function datenblatt(b,st,nochmal){const d=daten(b);karte(`<img src="teil3/f${b.S}_${b.Q}.webp" alt="" style="width:100%;max-height:200px;object-fit:contain"><h2>${b.S}S${b.Q}P · ${RAD[b.S]} V</h2><p class="st" style="font-size:30px">${'★'.repeat(st)+'☆'.repeat(3-st)}</p><table class="blatt">${[['Zellen',`${d.n} × ${b.gr}`],['Nennspannung',komma(d.v,1)+' V'],['Voll geladen',komma(d.voll,1)+' V'],['Kapazität',komma(d.ah,1)+' Ah'],['Energie',Math.round(d.wh)+' Wh'],['Reichweite, grob',Math.round(d.wh/12)+' km'],['Zellen liefern höchstens',`etwa ${d.a} A`],['BMS',`${b.S}S, ${bmsA(b)} A`],['Maße, nur Zellen',`${Math.round(d.l)} × ${Math.round(d.br)} × ${Math.round(d.h)} cm`],['Gewicht, nur Zellen',komma(d.kg,1)+' kg']].map(([a,c])=>`<tr><td>${a}</td><td><b>${c}</b></td></tr>`).join('')}</table>`,nochmal?[['Noch einmal bauen',nochmal],['Schließen',null,'leise']]:[['Zu meinen Akkus',()=>{stand.teil=3;start()}]])}

// ===== ABLAUF =====
const SCHRITTE=[['Planen',sPlan],['Zellen einsetzen',sZellen],['Probeschweißen',sProbe],['Vorderseite schweißen',s=>sSchweiss(s,0)],['Rückseite schweißen',s=>sSchweiss(s,1)],['BMS auswählen',sBms],['Messkabel anlöten',sKabel],['Messkabel prüfen',sMess],['Dicke Kabel und Stecker',sDick],['Isolieren und einschrumpfen',sIso],['Endprüfung',sEnde]];
function werkstatt(){stand.teil=3;const b=stand.bau,i=b.step,[n,f]=SCHRITTE[i];document.body.classList.add('echt');
  const m=rahmen(n,()=>{S.an=false;start()});m.innerHTML=`<div class="balkenweg">${SCHRITTE.map((_,k)=>`<i class="${k<i?'ok':k===i?'jetzt':''}"></i>`).join('')}</div><div class="rede">${zelli()}<div class="blase"></div></div><div class="feld bank"><p style="margin:auto">Bauteile werden geladen …</p></div><div class="lage"></div><div class="fuss"></div>`;
  S=neueBuehne(i);const s=S,alt=s.patzer.bind(s),altU=s.unfall.bind(s);s.b=b;s.lage=$('.lage');
  s.patzer=t=>{b.f++;merke();alt(t)};s.unfall=(...a)=>{b.f++;altU(...a)};
  s.weiter=(t='Weiter')=>s.knopf([[t,()=>{T.klick();s.an=false;s.w&&s.w.aus();b.step++;merke();werkstatt()}]]);
  s.sag('Einen Moment, ich hole die Teile.');
  bilderLaden(p=>{const q=$('p',s.feld);if(q)q.textContent=`Bauteile werden geladen … ${Math.round(p*100)} %`}).then(()=>{if(!s.an)return;s.w=werkbank(s.feld,b);grund(s.w,i);f(s);window.WB=s.w}).catch(()=>{s.sag('Die Bilder der Bauteile konnten nicht geladen werden. Bist du online? Beim ersten Mal braucht Teil 3 Internet.','ernst');s.knopf([['Noch einmal versuchen',()=>werkstatt()]])})}
// Zustand des Akkus zu Beginn eines Schritts
function grund(w,i){const b=w.b;if(i>=2){w.voll=b.S*b.Q}if(i>=3)w.oben=true;const vorn=baender(b,0);if(i>=5){w.baender=vorn;w.laschen=true;for(const[a,e]of vorn)for(let x=a;x<=e;x++)for(let j=0;j<b.Q;j++)w.punkte.add(x+'_'+j)}if(i>=6){w.bms=b.bms||bmsA(b);w.lose=1}if(i>=7)w.kabel=[...Array(b.S+1).keys()];if(i>=9){w.dick=['B-','P-','C-','B+'];w.stecker=1}}
function baender(b,seite){const l=[];if(seite)l.push([0,0]);for(let i=seite?1:0;i<b.S;i+=2)l.push(i+1<b.S?[i,i+1]:[i,i]);return l}
const chips=(l,an,at)=>`<div class="chips">${l.map(([k,t])=>`<button data-${at}="${k}" class="${String(k)===String(an)?'an':''}">${t}</button>`).join('')}</div>`;
const lage=(s,h)=>{s.lage.innerHTML=h};
const schild=(s,h)=>{let e=$('.schildchen',s.feld);if(!h){e&&e.remove();return}if(!e){e=document.createElement('div');e.className='schildchen';s.feld.append(e)}e.innerHTML=h};

function sPlan(s){const b=s.b,w=s.w;
  const zeig=()=>{const d=daten(b);w.voll=b.S*b.Q;w.alles(false);s.sag(urteil(b),b.S===14||d.wh>900?'ernst':'froh');
    lage(s,`${chips([['21700','21700 · 5 Ah'],['18650','18650 · 2,5 Ah']],b.gr,'gr')}${chips([[10,'10S · 36 V'],[13,'13S · 48 V'],[14,'14S · 52 V']],b.S,'s')}${chips([2,3,4,5].map(q=>[q,q+'P']),b.Q,'q')}<div class="werte"><span><b>${komma(d.v,1)} V</b>${d.n} Zellen</span><span><b>${komma(d.ah,1)} Ah</b>Kapazität</span><span><b>${Math.round(d.wh)} Wh</b>Energie</span><span><b>${d.a} A</b>höchstens</span></div>`);
    for(const[a,k]of[['gr','gr'],['s','S'],['q','Q']])$$(`[data-${a}]`,s.lage).forEach(x=>x.onclick=()=>{b[k]=a==='gr'?x.dataset.gr:+x.dataset[a];merke();T.klick();zeig()})};
  w.voll=b.S*b.Q;w.alles(true);zeig();
  s.knopf([['Diesen Akku bauen',()=>{const los=()=>{T.ja();s.an=false;w.aus();b.f=0;b.step=1;merke();werkstatt()};if(b.S===14)return karte('<h2>52 Volt, bist du sicher?</h2><p>Voll geladen hat dieser Akku 58,8 V. Eine Motorsteuerung für 48 V ist meist nur bis 54,6 V ausgelegt und kann durchbrennen.</p><p>In echt nur mit passender Steuerung und passendem Ladegerät.</p>',[['Verstanden, bauen',los],['Lieber 48 V',()=>{b.S=13;merke();zeig()},'leise']]);los()}]])}

function sZellen(s){const b=s.b,w=s.w;let i=0,gut=0;w.voll=0;w.gruppe(0,true);
  const frag=()=>{w.gruppe(Math.min(i,b.S-2));schild(s,`<b>Gruppe ${i+1} von ${b.S}</b>${b.Q} Zellen, alle gleich herum`);
    s.sag(i===0?`Setze die Zellen in den Halter. Gruppe 1 beginnt mit dem <b>Pluspol nach oben</b>. Den erkennst du am kleinen Knopf mit weißem Isolierring.`:i===1?'Jetzt Gruppe 2. Damit später Plus auf Minus trifft, muss sie <b>andersherum</b> stehen.':'Und die nächste Gruppe? Schau auf die Nachbarn.');
    const l=[['Plus nach oben',()=>rein(true)],['Minus nach oben',()=>rein(false),'leise']];if(gut>=5)l.push(['Rest nach diesem Muster einsetzen',rest,'gruen']);s.knopf(l)};
  const wirfRein=(is,f)=>{s.fuss.innerHTML='';w.fall=[];is.forEach((q,n)=>{for(let j=0;j<b.Q;j++)w.fall.push({i:q,j,pol:q%2===0,v:(q*7+j*3)%3,z:9,warte:n*7+(b.Q-1-j)*5})});w.fall.sort((a,c)=>c.j-a.j||c.i-a.i);w.fallEnde=()=>{w.voll=(is[is.length-1]+1)*b.Q;w.neu();f()}};
  const rein=pl=>{if(pl!==(i%2===0))return s.patzer(i===0?'Andersherum: Wir beginnen links mit Plus nach oben. Dort hängt später das Minus-Ende auf der Rückseite.':'Halt! Dann stünden zwei Gruppen gleich herum nebeneinander. Das Nickelband würde Plus mit Plus verbinden, und die Reihe wäre unterbrochen.');
    ton(300,.08,'triangle',.1);wirfRein([i],()=>{T.klick();gut++;i++;i<b.S?frag():fertig()})};
  const rest=()=>{T.klick();w.alles();const l=[];while(i<b.S)l.push(i++);wirfRein(l,fertig)};
  const fertig=()=>{T.ja();w.alles();schild(s,`<b>${b.S*b.Q} Zellen</b>sitzen im Halter`);s.sag('Alle Zellen sitzen, immer abwechselnd. Oben kommt noch ein zweiter Halter drauf, dann kann nichts verrutschen.','stolz');s.knopf([['Zweiten Halter aufsetzen',()=>{T.ja();w.oben=true;w.neu();s.sag('Fest! Jetzt sind nur noch die Pole erreichbar. Genau da setzen wir gleich das Nickelband an.','stolz');s.weiter('Zum Probeschweißen')}]])};
  frag()}

function sProbe(s){const b=s.b,echt=s.w;echt.aus();const pb={gr:b.gr,S:2,Q:2},w=s.w=werkbank(s.feld,pb);w.voll=4;w.oben=true;w.baender=[[0,1]];w.rahme([[-2.6,-1.6,3.5],[4.6,-1.6,3.5],[-1.4,4,7],[3.6,4,7]],true,50,6);window.WB=w;
  let n=0,p=0,fehl=0,j=0;const reihe=['0_0','1_0','0_1','1_1'];
  const zeig=()=>{lage(s,`<p class="zeile">Nickelband</p>${chips(NICKEL.map((t,k)=>[k,t]),n,'n')}<p class="zeile">Impuls am Schweißgerät</p>${chips(IMPULS.map((t,k)=>[k,t]),p,'p')}`);$$('[data-n]',s.lage).forEach(x=>x.onclick=()=>{n=+x.dataset.n;T.klick();zeig()});$$('[data-p]',s.lage).forEach(x=>x.onclick=()=>{p=+x.dataset.p;T.klick();zeig()})};
  const knopf=()=>s.knopf([['Probepunkt setzen',los]]);
  const los=()=>{s.fuss.innerHTML='';if(j>3){j=0;w.punkte.clear()}const k=reihe[j++],[i,q]=k.split('_').map(Number),pp=ZT[b.gr].p;w.stift=[i*pp,q*pp,ZT[b.gr].h+.1];w.neu();
    setTimeout(()=>{if(!s.an)return;T.zapp();const[x,y]=w.schirm(...w.stift);wirf(x,y,'funke',p>n?70:p<n?6:30);if(p>n)wirf(x,y,'rauch',10);w.punkte.add(k);w.neu();
      setTimeout(()=>{if(!s.an)return;w.stift=null;w.neu();const f=t=>{if(++fehl>2)s.patzer(t);else{T.nein();s.sag(t,'ernst')}knopf()};
        if(p<n)return f(`Zugprobe: Das Band löst sich. ${IMPULS[p]} sind für ${NICKEL[n]} zu schwach. Mehr Impuls!`);
        if(p>n)return f(`Loch gebrannt! ${IMPULS[p]} sind für ${NICKEL[n]} zu viel. Gut, dass das nur ein Probestück war.`);
        if(n===0)return f('Hält, aber 0,10 mm ist zu dünn: Bei 20 bis 30 Ampere wird das Band heiß. Nimm dickeres.');
        T.ja();b.n=n;b.p=p;merke();s.sag(n===1?'Zugprobe bestanden! 0,15 mm mit 7 ms: genug Strom und gut zu schweißen. So machen wir es.':'Zugprobe bestanden! 0,20 mm leitet am besten, braucht aber ein kräftiges Schweißgerät.','stolz');lage(s,'');s.weiter('Zum echten Akku')},700)},420)};
  s.sag('Nie direkt am Akku anfangen! An einem <b>Probestück</b> suchst du Banddicke und Impuls, die zusammenpassen. Zwei Fehlversuche sind frei.');zeig();knopf()}

function sSchweiss(s,seite){const b=s.b,w=s.w,Z=ZT[b.gr],l=baender(b,seite);w.seite=seite;w.oben=true;w.baender=[];w.punkte=new Set;let n=0,arbeit=false;
  const mitteB=([a,e])=>(a+e)/2,grenze=k=>[(k-.5)*Z.p,(b.Q-1)*Z.p/2,Z.h];
  const legen=(i,f)=>{w.baender.push(l[i]);T.klick();w.neu();f&&f()};
  const zapp=(i,j,f)=>{w.stift=[i*Z.p,j*Z.p,Z.h+.1];w.neu();setTimeout(()=>{if(!s.an)return;T.zapp();const[x,y]=w.schirm(...w.stift);wirf(x,y,'funke',26);w.punkte.add(i+'_'+j);w.neu();setTimeout(()=>{if(!s.an)return;w.stift=null;w.neu();f()},190)},170)};
  const zellen=()=>{const[a,e]=l[n],o=[];for(let i=a;i<=e;i++)for(let j=0;j<b.Q;j++)if(!w.punkte.has(i+'_'+j))o.push([i,j]);return o};
  const schweissen=()=>{s.sag(n===0?'Tippe auf jede Zelle unter dem Band. Die Stifte setzen dann <b>zwei Impulse</b>, also vier Punkte.':'Tippe wieder jede Zelle an. Jeder Pol braucht seine eigenen Punkte.');const zaehl=()=>schild(s,`<b>Band ${n+1} von ${l.length}</b>noch ${zellen().length} Zellen`);zaehl();
    w.tippe(()=>zellen().map(([i,j])=>[i*Z.p,j*Z.p,Z.h]),k=>{if(arbeit)return;arbeit=true;const[i,j]=zellen()[k];zapp(i,j,()=>{arbeit=false;zaehl();if(!zellen().length)bandFertig()})},40)};
  const bandFertig=()=>{w.ruhe();n++;if(n>=l.length)return ende();if(n===(seite?1:1))return seite?frage():zweites();s.sag('Hält! Den Rest machst du genauso. Ich helfe dir dabei.','stolz');T.ja();s.knopf([['Übrige Bänder schweißen',rest]])};
  const zweites=()=>{T.ja();const[a]=l[1];w.gruppe(2,false,2.6);s.sag('Sauber! Wohin gehört das <b>nächste Band</b>? Tippe auf die richtige Lücke.','stolz');schild(s,'<b>Nächstes Band</b>Welche Gruppen verbindest du?');w.marke=[[...grenze(2),15],[...grenze(3),15]];
    w.tippe(()=>[grenze(2),grenze(3)],k=>{if(k===0)return s.patzer('Nein, Gruppe 2 und 3 verbinden wir erst auf der <b>Rückseite</b>. Vorne immer paarweise: 1–2, 3–4, 5–6 …');w.marke=null;legen(1,schweissen)},40)};
  const frage=()=>{T.ja();w.gruppe(1.4,false,2.5);s.sag('Gruppe 1 bekommt ein eigenes Band, das ist unser <b>Minus-Ende</b>. Welche Lücke überbrückst du als Nächstes?','stolz');schild(s,'<b>Rückseite</b>Vorne sind 1–2 und 3–4 verbunden');w.marke=[[...grenze(1),15],[...grenze(2),15]];
    w.tippe(()=>[grenze(1),grenze(2)],k=>{if(k===0){w.marke=null;w.ruhe();const[x,y]=w.schirm(...grenze(1));w.neu();return s.unfall('Kurzschluss!','Gruppe 1 und 2 sind vorne schon verbunden. Ein zweites Band hinten schließt den Kreis direkt über die Zellen. Es fließen sofort hunderte Ampere. Hinten verbindest du immer <b>versetzt</b>: 2–3, 4–5, 6–7.',frage)}w.marke=null;legen(1,schweissen)},40)};
  const rest=()=>{s.fuss.innerHTML='';w.alles();s.sag('Band für Band. In echt machst du zwischendurch Pausen, damit Zellen und Gerät abkühlen.');schild(s,'');const lauf=()=>{if(!s.an)return;if(n>=l.length)return setTimeout(ende,250);legen(n);const o=zellen(),z=()=>{if(!s.an)return;const q=o.splice(0,2);if(!q.length){n++;return setTimeout(lauf,40)}for(const[i,j]of q){w.punkte.add(i+'_'+j);const[x,y]=w.schirm(i*Z.p,j*Z.p,Z.h);wirf(x,y,'funke',9)}T.zapp();w.neu();setTimeout(z,75)};z()};setTimeout(lauf,500)};
  const ende=()=>{w.ruhe();w.alles();schild(s,`<b>${l.length} Bänder</b>${b.S*b.Q*4} Schweißpunkte`);T.sieg();if(seite){s.sag(`Alle Gruppen hängen jetzt in einer Kette. Zwischen den Enden liegen rund <b>${komma(b.S*VZ)} V</b>. Ab hier: kein Metallwerkzeug auf den Akku legen!`,'stolz');s.weiter('Zum BMS')}else{s.sag('Vorderseite fertig! Jetzt drehen wir den Akku um.','stolz');s.weiter('Akku umdrehen')}};
  w.gruppe(seite?.9:1,true,2.3);s.sag(seite?'Umgedreht! Wo eben Plus war, ist jetzt Minus. Zuerst das einzelne Band auf <b>Gruppe 1</b>.':'Das erste Nickelband verbindet Gruppe 1 und 2: Plus der einen mit Minus der anderen.');schild(s,seite?'<b>Rückseite</b>Alle Pole sind vertauscht':`<b>Vorderseite</b>${NICKEL[b.n||1]} Nickel, ${IMPULS[b.p||1]}`);
  s.knopf([['Nickelband auflegen',()=>{s.fuss.innerHTML='';legen(0,schweissen)}]])}

function sBms(s){const b=s.b,A=bmsA(b),d=daten(b),fS=b.S===13?14:13,l=misch([[b.S,A],[b.S,A===30?20:30],[fS,30],[b.S===10?14:10,20]]);s.feld.classList.add('lauf');s.w.aus();
  s.sag(`Das BMS überwacht jede Gruppe. Dein Akku hat <b>${b.S} Gruppen</b>, und die Zellen liefern höchstens etwa <b>${d.a} A</b>. Welche Platine passt?`);
  s.feld.innerHTML=l.map(([S_,a],i)=>`<button class="platine" data-i="${i}"><img src="teil3/b${S_}_${a}.webp" alt=""><span><b>${S_}S · ${a} A</b>${S_+1} Messkabel</span></button>`).join('');
  $$('[data-i]',s.feld).forEach(k=>k.onclick=()=>{const[S_,a]=l[k.dataset.i];const raus=t=>{k.classList.add('weg');k.disabled=true;s.patzer(t)};
    if(S_!==b.S)return raus(S_<b.S?`Diese Platine hat nur ${S_+1} Messkabel. ${b.S-S_} Gruppen blieben unbewacht!`:`Die erwartet ${S_} Gruppen. Weil welche fehlen, meldet sie Unterspannung und schaltet nie ein.`);
    if(a>d.a)return raus(`Gefährlich: Dieses BMS erlaubt 30 A, deine Zellen schaffen zusammen nur ${d.a} A. Es würde zu spät abschalten.`);
    T.ja();b.bms=a;merke();$$('[data-i]',s.feld).forEach(q=>q.disabled=true);k.style.outline='4px solid var(--gelb)';k.style.opacity=1;s.sag(a===A?`Passt: ${b.S} Gruppen und ${a} A. Oben der weiße Stecker für die Messkabel, unten die Leistungstransistoren, die den Strom schalten.`:`Geht auch: Es schaltet schon bei 20 A ab. Das ist sicher, am Berg aber vielleicht zu früh.`,'stolz');s.weiter('Messkabel anlöten')})}

function sKabel(s){const b=s.b,w=s.w;w.bms=b.bms||bmsA(b);w.lose=1;w.kabel=[];w.alles(true,true);let k=0,wahl=null,gut=0;const alle=[...Array(b.S+1).keys()],ort=i=>{const n=w.knoten(i);return[n.x,n.y,n.z]};
  const frag=()=>{wahl=null;w.marke=null;schild(s,`<b>Messgerät: –,–– V</b>Kabel ${k?'B'+k:'B−'}, ${k===b.S?'rot':knick(k).replace(/e$/,'')}`);
    s.sag(k===0?'Der weiße Stecker bleibt noch <b>ab</b>. Kabel <b>B−</b> (schwarz) kommt ans Minus-Ende, also Gruppe 1 auf der Rückseite. Tippe den Punkt an, das Messgerät hilft.':k===b.S?`Letztes Kabel, das rote <b>B${k}</b>: ganz ans Plus-Ende. Dort misst du ${komma(k*VZ)} V.`:`Kabel <b>B${k}</b>: ans Band zwischen Gruppe ${k} und ${k+1}. ${k} × 3,55 V sind <b>${komma(k*VZ)} V</b>.`);
    w.tippe(()=>alle.map(ort),i=>{if(w.kabel.includes(i))return;wahl=i;ton(420+i*30,.07,'triangle',.1);w.marke=[[...ort(i),13]];schild(s,`<b>Messgerät: ${komma(i*VZ)} V</b>Kabel ${k?'B'+k:'B−'}, ${k===b.S?'rot':knick(k).replace(/e$/,'')}`);kn()},30);kn()};
  const kn=()=>{const l=[['Hier anlöten',()=>{if(wahl===null)return;if(wahl!==k){s.patzer(`Hier sind ${komma(wahl*VZ)} V, für ${k?'B'+k:'B−'} brauchst du ${komma(k*VZ)} V. Gut, dass du erst misst und dann lötest!`);wahl=null;w.marke=null;return kn()}
      ton(700,.12,'triangle',.12);const[x,y]=w.schirm(...ort(k));wirf(x,y,'rauch',5);w.kabel.push(k);gut++;k++;k<=b.S?frag():ende()}]];if(gut>=5)l.push(['Rest genauso anlöten',rest,'gruen']);const[a]=s.knopf(l);a.disabled=wahl===null};
  const rest=()=>{s.fuss.innerHTML='';w.ruhe();w.marke=null;const f=()=>{if(!s.an)return;if(k>b.S)return ende();w.kabel.push(k);const[x,y]=w.schirm(...ort(k));wirf(x,y,'rauch',3);ton(500+k*25,.07,'triangle',.1);k++;w.neu();setTimeout(f,170)};f()};
  const ende=()=>{w.ruhe();w.marke=null;w.neu();T.sieg();schild(s,`<b>${b.S+1} Messkabel</b>Stecker noch nicht eingesteckt!`);s.sag('Alle Messkabel sind dran. Aber noch nicht einstecken: Ein einziges vertauschtes Kabel zerstört das BMS.','stolz');s.weiter('Erst prüfen')};
  frag()}

function sMess(s){const b=s.b,w=s.w;w.alles(true,true);const tausch=Math.random()<.5,k=2+(Math.random()*(b.S-3)|0),V=[...Array(b.S+1).keys()].map(i=>i*VZ);if(tausch)[V[k],V[k+1]]=[V[k+1],V[k]];else V[k]=0;let heil=false;
  schild(s,'<b>Stecker durchmessen</b>immer gegen B−');
  const zeig=()=>{lage(s,`<div class="pins">${V.map((v,i)=>`<button data-k="${i}"><i>${i?'B'+i:'B−'}</i>${komma(v)}</button>`).join('')}</div>`);$$('[data-k]',s.lage).forEach(x=>x.onclick=()=>{const i=+x.dataset.k;if(heil)return;if(i===k||(tausch&&i===k+1)){heil=true;if(tausch)[V[k],V[k+1]]=[V[k+1],V[k]];else V[k]=k*VZ;T.ja();zeig();s.sag(tausch?`Gefunden! B${k} und B${k+1} waren <b>vertauscht</b>. Umgelötet, jetzt steigt die Spannung sauber an.`:`Gefunden! B${k} zeigte 0 V: eine <b>kalte Lötstelle</b> ohne Kontakt. Nachgelötet!`,'stolz');s.weiter('Weiter zu den dicken Kabeln')}else s.patzer(`B${i} ist in Ordnung: ${i} × 3,55 V sind ${komma(i*VZ)} V.`)})};
  s.sag('Miss jeden Kontakt gegen B−. Jeder muss <b>3,55 V mehr</b> haben als der vorige. Einer stimmt nicht! Tippe ihn an.');zeig();
  s.knopf([['Alles in Ordnung, einstecken',()=>s.unfall('BMS zerstört!',tausch?`B${k} und B${k+1} waren vertauscht. Das BMS bekam dort eine verkehrte Spannung und ist durchgebrannt.`:`B${k} hatte keinen Kontakt. Das BMS sieht diese Gruppe nicht und kann sie nicht schützen. Manche Platinen gehen dabei kaputt.`,()=>s.sag('Schau genau hin: Wo steigt die Spannung nicht um 3,55 V?'),w.c),'leise']])}

function sDick(s){const b=s.b,w=s.w;w.alles(true,true);const o=w.bmsOrt();
  const Z={minus:['nickel','Minus-Ende, Gruppe 1'],xt:['xt60','Ausgang zum Motor'],lade:['buchse','Ladebuchse'],sich:['fuse','Sicherung, dann Ausgang']};
  const F=[['B-','<b>B−</b> auf der Platine, das dicke blaue Kabel. Wohin damit?','minus','Richtig: B− kommt direkt an das Minus-Ende der Zellen. Dieses Kabel immer zuerst.',{xt:'B− am Ausgang? Dann umgeht der Motor das BMS, und nichts ist mehr geschützt.',lade:'B− an der Ladebuchse würde ungeschützt laden. Hier entstehen echte Brände!',sich:'Die Sicherung sitzt auf der Plus-Seite.'}],
   ['P-','<b>P−</b>, dort kommt der geschaltete Minus für den Verbraucher heraus. Wohin?','xt','Genau: P− geht zum Ausgang. Schaltet das BMS ab, ist der Motor stromlos.',{minus:'Dann wäre das BMS überbrückt und könnte nie abschalten!',lade:'Zum Laden gibt es bei dieser Platine einen eigenen Anschluss: C−.',sich:'Die Sicherung sitzt auf der Plus-Seite.'}],
   ['C-','<b>C−</b> steht für Charge, also Laden. Wohin?','lade','Ja, an die Ladebuchse. So kann das BMS auch das Laden stoppen.',{minus:'Dann würde am BMS vorbei geladen. Überladung!',xt:'Der Ausgang hängt schon an P−.',sich:'Die Sicherung sitzt auf der Plus-Seite.'}],
   ['B+',`Zum Schluss das rote <b>Plus-Kabel</b> von Gruppe ${b.S}. Wohin zuerst?`,'sich','Perfekt! Erst durch die Sicherung, dann zum Ausgang. Bei einem Kurzschluss brennt sie durch, nicht dein Fahrrad.',{minus:'Plus an Minus: Das wäre der größte denkbare Kurzschluss!',xt:'Fast! Dazwischen gehört noch etwas, das bei Kurzschluss durchbrennt.',lade:'Die Ladebuchse bekommt auch Plus, aber zuerst brauchen wir ein Schutzteil.'}]];let n=0;
  const frag=()=>{const[t,f,ri,ja,nein]=F[n];s.sag(f);schild(s,`<b>${t.replace('-','−')}</b>Kabel ${n+1} von 4`);w.marke=t==='B+'?[[...Object.values(w.knoten(b.S)).slice(0,3),16]]:[[...padOrt(t),15]];w.neu();s.fuss.innerHTML='';
    lage(s,`<div class="teile">${Object.entries(Z).map(([k,[i,x]])=>`<button data-z="${k}"><img src="teil3/k_${i}.webp" alt="">${x}</button>`).join('')}</div>`);
    $$('[data-z]',s.lage).forEach(x=>x.onclick=()=>{const z=x.dataset.z;if(z!==ri){if(t==='B+'&&z==='minus'){w.marke=null;return s.unfall('Kurzschluss über den ganzen Akku!',`Plus und Minus direkt verbunden: ${komma(b.S*VZ)} V ohne jeden Widerstand. Das Kabel glüht sofort. Deshalb arbeitet man mit isoliertem Werkzeug und deckt das andere Ende immer ab.`,frag,w.c)}x.disabled=true;return s.patzer(nein[z])}
      T.ja();w.dick.push(t);w.marke=null;w.neu();s.sag(ja,'stolz');lage(s,'');s.knopf([[++n<F.length?'Nächstes Kabel':'Messstecker einstecken',()=>{T.klick();n<F.length?frag():stecken()}]])})};
  const padOrt=t=>[o[0]+{'B-':.75,'C-':10.9,'P-':12.1}[t],o[1]+.85,.3];
  const stecken=()=>{s.fuss.innerHTML='';schild(s,'');const t0=performance.now();w.lebt=true;s.lauf(()=>{const q=Math.min(1,(performance.now()-t0)/900);w.stecker=q<1?q*.98:1;w.neu();if(q<1)return;w.lebt=false;T.sieg();s.sag('Klick! Das BMS wacht auf und sieht alle Gruppen. Manche Platinen schalten erst frei, wenn einmal kurz das Ladegerät dran war.','stolz');s.weiter('Isolieren');return false})};
  frag()}

function sIso(s){const b=s.b,w=s.w;w.alles(true,true);
  const E=[['ntc','Temperatur-Fühler','Der Fühler klebt direkt an einer Zelle in der Mitte, dort wird es am wärmsten. Ab etwa 60 °C schaltet das BMS ab.'],['ringe','Isolierplatten','Beide Seiten sind abgedeckt. Kein blankes Nickel mehr!'],['kapton','BMS mit Kaptonband','Das BMS liegt auf der Isolierung, die Kabel sind mit Kaptonband fixiert. Nichts kann scheuern.'],['schlauch','Schrumpf&shy;schlauch','Drüberziehen und mit dem Heißluftgebläse rundherum erwärmen.']];let n=0;const mi=misch([0,1,2,3]);
  const teile=()=>{lage(s,`<div class="teile">${mi.map(i=>`<button data-i="${i}" ${i<n?'disabled':''}><img src="teil3/k_${E[i][0]}.webp" alt="">${E[i][1]}</button>`).join('')}</div>`);$$('[data-i]',s.lage).forEach(x=>x.onclick=()=>nimm(+x.dataset.i))};
  const nimm=i=>{if(i!==n){if(n===1&&i===2)return s.unfall('Kurzschluss unter dem BMS!','Die Lötstellen auf der Unterseite der Platine lagen direkt auf dem Nickelband. Zwischen Platine und Zellen gehört immer eine Isolierplatte.',()=>s.sag('Was muss zwischen Nickelband und BMS?'),w.c);
      return s.patzer(i===3?'Der Schrumpfschlauch kommt ganz zum Schluss. Danach kommst du an nichts mehr heran.':n===0?'Zuerst das Teil, das direkt an den Zellen sitzen muss. Später kommst du dort nicht mehr hin.':'Noch nicht. Zuerst muss das blanke Nickel abgedeckt sein.')}
    T.ja();s.sag(E[i][2],'stolz');n++;if(n<4){schild(s,`<b>${n} von 4 erledigt</b>${E[i][1]}`);
      if(n===1)w.marke=[[Math.floor(b.S/2)*ZT[b.gr].p,-1,3,14]];else w.marke=null;if(n===2)w.extra=platten;if(n===3){w.bmsAuf=true;w.alles()}w.neu();return teile()}
    w.marke=null;lage(s,'');schild(s,'<b>Heißluft</b>gleichmäßig, nicht zu lange auf eine Stelle');let t=0;w.lebt=true;s.lauf(d=>{t+=d/1.8;const[x,y]=mitte(w.c);if(t<1){if(Math.random()<.5)wirf(x-120+t*240,y+20,'rauch',2);w.nurFertig=t>.35?{a:Math.min(1,(t-.35)/.4),gr:1.12-.12*Math.min(1,(t-.35)/.65)}:null;fertigCam();w.neu();return}
      w.nurFertig={a:1,gr:1};fertigCam();w.lebt=false;w.neu();T.sieg();schild(s,`<b>${b.S}S${b.Q}P</b>fertig eingeschrumpft`);s.sag('Das sieht aus wie gekauft! Bevor er ans Rad darf, kommt die Endprüfung.','stolz');s.weiter('Zur Endprüfung');return false})};
  const fertigCam=()=>fertigSicht(w,b);
  const platten=(g)=>{const Z=ZT[b.gr],q=Z.p,x=(b.S-1)*q+.9,y=(b.Q-1)*q+.9,z=Z.h+.13;g.save();g.beginPath();for(const[u,v]of[[-.9,-.9],[x,-.9],[x,y],[-.9,y]])g.lineTo(...w.auf(u,v,z));g.closePath();const l=g.createLinearGradient(...w.auf(0,y,z),...w.auf(x,0,z));l.addColorStop(0,'#a9bdb6');l.addColorStop(.5,'#8ea39c');l.addColorStop(1,'#b3c4be');g.fillStyle=l;g.shadowColor='#0008';g.shadowBlur=8;g.shadowOffsetY=3;g.fill();g.strokeStyle='#5f736c';g.lineWidth=1;g.stroke();g.restore()};
  s.sag('Fast fertig. Vier Dinge fehlen noch. Was kommt <b>zuerst</b>?');teile()}
function fertigSicht(w,b){const m=SPRITES[`f${b.S}_${b.Q}`],r=w.c.getBoundingClientRect(),k=24;w.cam={...w.cam,s:Math.min((r.width-24)/(m[2]/k),(r.height-60)/(m[3]/k))}}

function sEnde(s){const b=s.b,w=s.w,d=daten(b);w.nurFertig={a:1,gr:1};fertigSicht(w,b);w.neu();const soll=b.S*VZ,falsch=(b.S-1)*VZ;schild(s,'<b>Endprüfung</b>Ausgang messen');
  s.sag(`Miss am Ausgang. Welchen Wert erwartest du bei <b>${b.S} Gruppen</b> mit je 3,55 V?`);
  const b1=s.knopf(misch([soll,falsch,b.S*3.55/2]).map(v=>[komma(v)+' V',()=>{if(v!==soll)return s.patzer(`Rechne: ${b.S} × 3,55 V. In der Reihe zählt jede Gruppe.`);T.ja();schild(s,`<b>${komma(soll)} V</b>Ausgang in Ordnung`);laden()},'leise']));b1.forEach(x=>x.style.flexBasis='100%');
  const laden=()=>{s.sag('Stimmt genau! Jetzt das erste Laden, mit dir daneben. Welches <b>Ladegerät</b>?','stolz');const q=s.knopf([42,54.6,58.8].map(v=>[`Ladegerät ${komma(v,1)} V`,()=>{const r=+d.voll.toFixed(1);if(v>r)return s.unfall('Überladen!',`${komma(v,1)} V sind zu viel für ${b.S} Gruppen. Voll sind ${komma(r,1)} V. Ein gutes BMS trennt dann, aber verlassen darfst du dich darauf nie.`,laden,w.c);if(v<r)return s.patzer(`${komma(v,1)} V reichen nicht. ${b.S} × 4,2 V sind ${komma(r,1)} V.`);T.sieg();fertig()},'leise']));q.forEach(x=>x.style.flexBasis='100%')};
  const fertig=()=>{const st=b.f<=1?3:b.f<=4?2:1,k=schluessel(b);stand.sammlung=stand.sammlung||{};stand.sammlung[k]=Math.max(stand.sammlung[k]||0,st);const fertigB={gr:b.gr,S:b.S,Q:b.Q};stand.bau=null;merke();s.an=false;s.fuss.innerHTML='';s.sag('Voll geladen, alle Gruppen gleich, handwarm. Dein Akku ist fertig!','stolz');wirf(innerWidth/2,innerHeight*.35,'konfetti',90);setTimeout(()=>datenblatt(fertigB,st),1300)}}
