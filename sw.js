// Offline cache for Jo Likhya Kartar. The version changes whenever any file changes.
const V = "jlk-3f1ad852c261";
const FILES = ["./", "index.html", "icon.png", "manifest.webmanifest", "engine.js", "report.js", "swisseph.js", "swisseph.wasm", "swisseph.data"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("jlk-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // place search goes to the network
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); }
    return r;
  })).catch(() => caches.match("index.html")));
});
