# Zeit pro Bild mit Software-Grafik: taugt nur als Vergleich zwischen zwei Fassungen
exec(open('t8.py').read().split("laden(dict(frei=s2))")[0])
laden(dict(frei=alle,ein=dict(b=dict(w=0,f=1,l=2),w=dict(w=0,f=0,l=1),hb=[0,1,2],hw=[0,1],d={k:1 for k in 'teppich poster wimpel blumen kaffee lichter aquarium pokal neon hund'.split()})));g.evaluate("bot(45)")
for n,x,z in(('Werkstatt',-1,1),('Fabrik',17,-3.4),('Laden',-15,-2.3)):
    hin(x,z,40)
    print(n,g.evaluate("""()=>{const t=__t,gl=t.renderer.getContext(),b=new Uint8Array(4),l=[];for(let i=0;i<24;i++){t.weiter(1/60);const s=performance.now();(t.bildmalen||t.male)();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);l.push(performance.now()-s);}l.sort((a,b)=>a-b);return 'Mittel '+(l.reduce((a,b)=>a+b)/24).toFixed(0)+' ms, Median '+l[12].toFixed(0)+' ms'}"""))
