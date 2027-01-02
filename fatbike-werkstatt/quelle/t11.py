# prüft den Reiter Einrichten: kaufen, wechseln, speichern, zu wenig Geld, schmale Handys
exec(open('t8.py').read().split("laden(dict(frei=s2))")[0])
def stand5(): return g.evaluate("JSON.stringify({geld:__t.G.geld,ein:__t.G.ein,bonus:document.querySelector('.wohl')?.textContent})")
def kachel(titel): # klickt eine Kachel nach Namen
    g.evaluate("n=>{const b=[...document.querySelectorAll('#liste .outfits button')].find(b=>b.querySelector('b').textContent===n);if(!b)throw 'fehlt '+n;b.click()}",titel)
laden(dict(frei=alle,geld=60000));W(60)
hin(1.45,-6.95,50);g.wait_for_timeout(500);g.click('[data-r=ein]');g.wait_for_timeout(900);W(10);shot('e1');print('Anfang',stand5())
kachel('Teppich');W(40);kachel('Poster');kachel('Hund');W(40);print('3 Deko',stand5());shot('e2')
kachel('Neon-Rad');W(5);print('zu teuer',stand5())
g.evaluate("document.querySelector('#liste').scrollTop=430");g.wait_for_timeout(200);shot('e3')
kachel('Waben');kachel('Koralle');W(20);g.evaluate("document.querySelector('#liste').scrollTop=430");shot('e4')
g.evaluate("[...document.querySelectorAll('#liste .chips button')].find(b=>b.textContent==='Fabrik').click()");W(3);kachel('Minz-Fliesen');W(30);g.evaluate("document.querySelector('#liste').scrollTop=430");shot('e5')
g.evaluate("[...document.querySelectorAll('#liste .chips button')].find(b=>b.textContent==='Laden').click()");W(3);kachel('Waben');kachel('Koralle');W(30);shot('e6')
print('gestaltet',stand5())
g.click('#bzu');hin(17,-3.4,40);shot('e7');hin(-14,-2,40);shot('e8')
g.evaluate("__t.G.weg=0;window.dispatchEvent(new Event('pagehide'))");g.reload();g.wait_for_function('window.fertig',timeout=90000);g.evaluate(BOT);W(30);print('nach Neustart',stand5(),g.evaluate("Object.keys(__t.EW.da).join()"))
# nur Werkstatt frei: keine Raumauswahl
laden(dict(frei={k:1 for k in "stand2 empfang akku tragen buero".split()},geld=900));hin(1.45,-6.95,50);g.wait_for_timeout(400);g.set_viewport_size(dict(width=360,height=640));g.wait_for_timeout(300);g.click('[data-r=ein]');g.wait_for_timeout(700);W(5);shot('e9');print('Räume',g.evaluate("document.querySelectorAll('#liste .chips button').length"),'Überbreite',g.evaluate("document.querySelector('#buero').scrollWidth-document.querySelector('#buero').clientWidth"),g.evaluate("[...document.querySelectorAll('#reiter button')].map(b=>b.scrollWidth-b.clientWidth).join()"))
g.set_viewport_size(dict(width=412,height=880))
