# misst Zeichenaufrufe, Dreiecke und Rechenzeit in allen Bereichen (voller Ausbau)
exec(open('t8.py').read().split("laden(dict(frei=s2))")[0])
laden(dict(frei=alle,ein=dict(b=dict(w=0,f=1,l=2),w=dict(w=0,f=0,l=1),hb=[0,1,2],hw=[0,1],d={k:1 for k in 'teppich poster wimpel blumen kaffee lichter aquarium pokal neon hund'.split()})));g.evaluate("bot(45)")
for n,x,z in(('Werkstatt',-1,1),('Fabrik',17,-3.4),('Laden',-15,-2.3),('Uebergang',5,2)):
    hin(x,z,40)
    r=g.evaluate("""()=>{const t=__t,r=t.renderer;r.info.autoReset=false;r.info.reset();t.male();const a={...r.info.render};r.info.autoReset=true;let s=performance.now();for(let i=0;i<300;i++)t.weiter(1/60);const js=(performance.now()-s)/300;let cast=0,sk=0;t.scene.traverseVisible(o=>{if(o.isMesh){if(o.castShadow)cast++;if(o.isSkinnedMesh)sk++}});return [a.calls,Math.round(a.triangles/1000),js.toFixed(2),cast,sk]}""")
    print(f"{n:10} Aufrufe {r[0]:4}  Dreiecke {r[1]:5}k  Rechenzeit {r[2]} ms  Schattenwerfer {r[3]}  Figuren {r[4]}")
