// Offline-Modus: holt immer zuerst die neueste Fassung und nimmt ohne Internet die gespeicherte.
// Alle Apps in diesem Repository teilen sich den Speicher des Browsers.
// Deshalb räumt diese Datei nur Speicher auf, deren Name mit "akku-werkstatt-" beginnt.
const CACHE = "akku-werkstatt-v3";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable.png", "icon-180.png", "schrift-titel.woff2", "schrift-text.woff2", "teil3.js"];
// Bilder der Bauteile für Teil 3
const BILDER = ["teil3/b10_20.webp", "teil3/b10_30.webp", "teil3/b13_20.webp", "teil3/b13_30.webp", "teil3/b14_20.webp", "teil3/b14_30.webp", "teil3/f10_2.webp", "teil3/f10_3.webp", "teil3/f10_4.webp", "teil3/f10_5.webp", "teil3/f13_2.webp", "teil3/f13_3.webp", "teil3/f13_4.webp", "teil3/f13_5.webp", "teil3/f14_2.webp", "teil3/f14_3.webp", "teil3/f14_4.webp", "teil3/f14_5.webp", "teil3/h18650.webp", "teil3/h21700.webp", "teil3/held.webp", "teil3/k_buchse.webp", "teil3/k_fuse.webp", "teil3/k_kapton.webp", "teil3/k_nickel.webp", "teil3/k_ntc.webp", "teil3/k_ringe.webp", "teil3/k_schlauch.webp", "teil3/k_xt60.webp", "teil3/matte.webp", "teil3/n18650_02.webp", "teil3/n18650_03.webp", "teil3/n18650_04.webp", "teil3/n18650_05.webp", "teil3/n18650_12.webp", "teil3/n18650_13.webp", "teil3/n18650_14.webp", "teil3/n18650_15.webp", "teil3/n21700_02.webp", "teil3/n21700_03.webp", "teil3/n21700_04.webp", "teil3/n21700_05.webp", "teil3/n21700_12.webp", "teil3/n21700_13.webp", "teil3/n21700_14.webp", "teil3/n21700_15.webp", "teil3/o18650_0.webp", "teil3/o18650_1.webp", "teil3/o21700_0.webp", "teil3/o21700_1.webp", "teil3/punkte.webp", "teil3/s10.webp", "teil3/s13.webp", "teil3/s14.webp", "teil3/stifte.webp", "teil3/v18650.webp", "teil3/v21700.webp", "teil3/z18650_00.webp", "teil3/z18650_01.webp", "teil3/z18650_02.webp", "teil3/z18650_10.webp", "teil3/z18650_11.webp", "teil3/z18650_12.webp", "teil3/z21700_00.webp", "teil3/z21700_01.webp", "teil3/z21700_02.webp", "teil3/z21700_10.webp", "teil3/z21700_11.webp", "teil3/z21700_12.webp"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([...FILES, ...BILDER].map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("akku-werkstatt-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, {ignoreSearch: true});
    // Erst vollständig laden und speichern, dann zeigen: Bricht die Verbindung ab, bleibt keine halbe Datei übrig
    const fresh = fetch(e.request, {cache: "no-cache"}).then(async r => { if (r.ok) await cache.put(e.request, r.clone()); return r; });
    e.waitUntil(fresh.catch(() => {}));
    if (!saved) return fresh;
    // Bei sehr langsamem Netz nach 3 Sekunden die gespeicherte Fassung zeigen
    const slow = new Promise(ok => setTimeout(() => ok(saved), 3000));
    return Promise.race([fresh.then(r => r.ok ? r : saved).catch(() => saved), slow]);
  })());
});
