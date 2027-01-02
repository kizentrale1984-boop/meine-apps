// Offline-Modus: holt immer zuerst die neueste Fassung und nimmt ohne Internet die gespeicherte.
// Alle Apps in diesem Repository teilen sich den Speicher des Browsers.
// Deshalb räumt diese Datei nur Speicher auf, deren Name mit "fatbike-werkstatt-" beginnt.
// Bei jeder neuen Fassung die Nummer erhöhen.
const CACHE = "fatbike-werkstatt-v4";
const FILES = ["./", "musik.mp3", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable.png", "icon-180.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("fatbike-werkstatt-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Musik kommt aus dem Speicher. Der Browser fragt sie in Stücken ab, deshalb wird hier passend zugeschnitten.
async function musik(req) {
  const r = await (await caches.open(CACHE)).match("musik.mp3");
  if (!r) return fetch(req);
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get("range") || "");
  if (!m) return r;
  const b = await r.blob(), a = +m[1], z = Math.min(m[2] ? +m[2] : b.size - 1, b.size - 1);
  if (a >= b.size) return new Response(null, {status: 416, headers: {"Content-Range": `bytes */${b.size}`}});
  return new Response(b.slice(a, z + 1), {status: 206, headers: {"Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Range": `bytes ${a}-${z}/${b.size}`, "Content-Length": String(z - a + 1)}});
}
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  if (new URL(e.request.url).pathname.endsWith("/musik.mp3")) return e.respondWith(musik(e.request));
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
