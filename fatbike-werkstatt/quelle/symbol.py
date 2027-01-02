# rendert das App-Symbol (icon-*.png) aus src/symbol.js nach app/
import base64,io,os,subprocess
from PIL import Image
from playwright.sync_api import sync_playwright
subprocess.run('npx esbuild src/symbol.js --bundle --minify --outfile=out/symbol.js --log-level=warning'.split(),check=True)
open('out/symbol.html','w').write('<body style=margin:0><script src=symbol.js></script>');os.makedirs('app',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page();g.goto('file://'+os.getcwd()+'/out/symbol.html');g.wait_for_function('window.fertig')
    for rand,l in((0,[('icon-192',192),('icon-512',512)]),(1,[('icon-180',180),('icon-maskable',512)])):
        i=Image.open(io.BytesIO(base64.b64decode(g.evaluate(f'male({rand})').split(',')[1])))
        for n,w in l:
            j=i.resize((w,w),Image.LANCZOS);(j.convert('RGB') if rand else j).save(f'app/{n}.png',optimize=True)
    b.close()
