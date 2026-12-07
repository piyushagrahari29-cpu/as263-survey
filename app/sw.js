// Keeps the field app working with no internet. Bump VERSION whenever you change any app file.
const VERSION = "ac263-v23";
const FILES = ["./", "index.html", "config.js", "questionnaire.js", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  ...["lotus","cycle","hand","elephant","kettle","kite","nota","person"].map(n => `sym/${n}.svg`)];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("admin.html")) return;
  // Network first (so updates reach phones), fall back to the saved copy when offline.
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
});
