import sys,os
from playwright.sync_api import sync_playwright
W,H=412,880
BOT='''
window.stopp=1;const t=__t;window.prot=[];window.bot=(sek,stop)=>{const dt=1/30;let n=0;for(let i=0;i<sek*30;i++){const p=t.sp.position,A=t.G.frei,FB=t.FB,has=w=>t.sp.stapel.some(o=>o.userData.t===w),vor=Object.keys(A).length;let z=t.ziel(),ruhe=false;
 const pad=t.felder.filter(f=>t.G.geld>=f.o.p-(t.gezahlt[f.o.id]||0)).sort((a,b)=>a.o.p-b.o.p)[0];
 const bk=A.buero&&!pad?Object.keys(t.BUE).filter(k=>(!t.BUE[k].ab||A[t.BUE[k].ab])&&(t.G.bue[k]||0)<10&&t.buePreis(k)*1.5<t.G.geld).sort((a,b)=>t.buePreis(a)-t.buePreis(b))[0]:null;const auf=document.querySelector('#auftrag.fertig');if(auf){auf.click();window.nAuf=(window.nAuf||0)+1;}const wi=document.querySelector('#wieder');if(!wi.hidden)document.querySelector('#holen').click();
 if(pad)z=[pad.o.x,pad.o.z];else if(bk){z=[t.BZ.x,t.BZ.z];const g=[...document.querySelectorAll('#buero.an .gut')][Object.keys(t.BUE).filter(k=>(!t.BUE[k].ab||A[t.BUE[k].ab])&&(t.G.bue[k]||0)<10&&t.buePreis(k)<=t.G.geld).indexOf(bk)];if(g)g.click();}
 else if(FB.offen&&(t.G.zeit%90)<62){const v=FB.an.find(a=>has(a.q.w)&&a.n+a.unter<6);if(v)z=[v.q.pad.x,v.q.pad.z];else if(FB.kasse.n>10)z=[FB.kasse.p.x,FB.kasse.p.z];else{const a=[...FB.an].sort((a,b)=>a.n+a.unter-b.n-b.unter)[0];const o=t.LAGERORT[a.q.w];z=[o.x,o.z];if(t.sp.stapel.length+t.sp.unterwegs>=t.sp.kap&&!t.sp.stapel.some(o=>o.userData.t!==a.q.w))z=[a.q.pad.x,a.q.pad.z];}}
 else{const fix=t.staende.find(s=>s.offen&&s.da&&s.kunde&&s.nah(p)&&(!s.braucht.length||s.einbau)&&!t.mechs.some(m=>m.job===s));const k=t.staende.filter(s=>s.kasse.n>5).sort((a,b)=>b.kasse.n-a.kasse.n)[0];
  if(fix){z=null;ruhe=true;}else{const ok=t.staende.find(s=>s.offen&&s.da&&s.kunde&&!t.mechs.some(m=>m.job===s)&&(!s.braucht.length||s.braucht.some(has)));const s=t.staende.find(s=>s.offen&&s.da&&s.braucht.length&&!t.mechs.some(m=>m.job===s));
  if(ok)z=[ok.x,ok.z+1.15];else if(k)z=[k.kasse.p.x,k.kasse.p.z];else if(!A.empfang&&t.schlange[0]?.da&&t.staende.some(s=>s.offen&&!s.kunde))z=[-2.8,1.95];else if(s)z=s.braucht[0]==='akku'?[-3.55,-5.6]:[-4.15,-1.35];else z=null;}}
 if(t.LA&&t.LA.offen&&!pad&&(t.sp.liefert||t.LA.pick&&t.LA.pick.da&&!t.LA.fahrer||(t.G.zeit%120)>60)){const L=t.LA,an=L.an,kn=L.pod.find(o=>!o.rad);
  if(t.sp.liefert&&kn)z=[kn.x-1.7,kn.z];else if(L.pick&&L.pick.da&&!L.fahrer)z=[8.3,6.75];else if(L.kasse.n>20)z=[L.kasse.p.x,L.kasse.p.z];else if(L.wartet&&!L.kass)z=[L.STAFF.x,L.STAFF.z];else{const v=an.find(a=>has(a.q.w)&&a.n+a.unter<12);if(v)z=[v.q.pad.x,v.q.pad.z];else{const a=[...an].sort((a,b)=>a.n-b.n)[0];if(a.n<9){const o=t.LADORT[a.q.w];z=[o.x,o.z];}}}}
 let x=0,y=0;if(z){if(!window.pf||window.pk!==z.join()||i%45===0){window.pf=t.weg(p,{x:z[0],z:z[1]});window.pk=z.join();}while(pf.length>1&&Math.hypot(pf[0].x-p.x,pf[0].z-p.z)<.3)pf.shift();const q=pf[0],dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d>.3){const k=1/d,c=Math.cos(.56),s=Math.sin(.56);x=(dx*c-dz*s)*k;y=(dx*s+dz*c)*k;}}
 t.joy.x=x;t.joy.y=y;if(t.PK&&t.PK.an){const k=window.pziel||(window.pziel=parkBot);[t.joy.x,t.joy.y]=k();}t.weiter(dt);n+=dt;if(Object.keys(A).length>vor)prot.push(Object.keys(A).at(-1)+' '+Math.round(t.G.zeit)+'s');if(stop&&stop(t))break;}t.joy.x=t.joy.y=0;return n;};
window.parkBot=()=>{const P=t.PK,pts=P.pfad;let b=0,bd=1e9;pts.forEach((q,i)=>{const d=(q.x-P.px)**2+(q.z-P.pz)**2;if(d<bd){bd=d;b=i;}});const q=pts[(b+12)%pts.length],dx=q.x-P.px,dz=q.z-P.pz,d=Math.hypot(dx,dz)||1,c=Math.cos(.56),s=Math.sin(.56);return[(dx*c-dz*s)/d,(dx*s+dz*c)/d];};
window.stand=()=>JSON.stringify({z:Math.round(t.G.zeit),geld:t.G.geld,rep:t.G.rep,frei:Object.keys(t.G.frei),k:t.kunden.length,s:t.schlange.length,st:t.staende.map(s=>[s.offen,!!s.kunde,s.da,s.braucht.join(),s.kasse.n]),sp:[t.sp.position.x.toFixed(1),t.sp.position.z.toFixed(1)],st2:t.sp.stapel.length});
document.querySelector('#start').classList.add('weg');
'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport=dict(width=W,height=H)); g.on('console',lambda m:None if 'GL' in m.text else print(m.text[:300])); g.on('pageerror',lambda e:print('FEHLER',e))
    g.goto('file://'+os.getcwd()+'/out/index.html'); g.wait_for_function('window.fertig',timeout=90000); g.evaluate(BOT)
    def shot(n): g.evaluate('__t.male()'); g.screenshot(path=f'out/{n}.png'); print(n,g.evaluate('stand()'))
    exec(open(sys.argv[1]).read())
    b.close()
