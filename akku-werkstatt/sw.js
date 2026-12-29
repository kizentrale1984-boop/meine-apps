// Offline-Modus: holt immer zuerst die neueste Fassung und nimmt ohne Internet die gespeicherte.
// Alle Apps in diesem Repository teilen sich den Speicher des Browsers.
// Deshalb räumt diese Datei nur Speicher auf, deren Name mit "akku-werkstatt-" beginnt.
const CACHE = "akku-werkstatt-v2";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable.png", "icon-180.png", "schrift-titel.woff2", "schrift-text.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting()));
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
