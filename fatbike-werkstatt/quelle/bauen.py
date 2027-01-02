# baut out/index.html (fuer das Claude-Artefakt) und app/index.html (fuer GitHub: installierbar, offline spielbar)
import subprocess,base64
subprocess.run('npx esbuild src/spiel.js --bundle --minify --target=es2021 --outfile=out/spiel.js --loader:.mp3=base64 --log-level=warning --legal-comments=inline'.split(),check=True)
f=''.join("@font-face{font-family:'Baloo 2';font-weight:%d;src:url(data:font/woff2;base64,%s) format('woff2')}"%(w,base64.b64encode(open(f'node_modules/@fontsource/baloo-2/files/baloo-2-latin-{w}-normal.woff2','rb').read()).decode()) for w in (700,800))
js=open('out/spiel.js').read().replace('</script','<\\/script')
h=open('src/seite.html').read().replace('/*FONT*/',f).replace('/*CODE*/',js)
open('out/index.html','w').write(h.replace('<!--APP-->',''))
APP='<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">'
import os;os.makedirs('app',exist_ok=True)
open('app/index.html','w').write(h.replace('<!--APP-->',APP).replace('</body>',"<script>if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})</script></body>"))
print(len(h)//1024,'KB')
