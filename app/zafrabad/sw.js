// Keeps the Zafrabad app working with no internet. Bump VERSION whenever any file in this folder changes.
const VERSION = "ac371-v3";
const FILES = ["./", "config.js", "questionnaire.js", "routes.js", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  ...["lotus","cycle","hand","elephant","kettle","kite","nota","person","stick"].map(n => `sym/${n}.svg`)];
const fill = () => caches.open(VERSION).then(c => c.addAll(FILES));
self.addEventListener("install", e => { e.waitUntil(fill()); self.skipWaiting(); });
// Only this app's old copies are removed: the AC 263 app on the same site keeps its own.
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("ac371-") && k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
// The page asks for a refill when it opens online, in case another app on this site cleared the saved copy.
self.addEventListener("message", e => { if (e.data === "fill") e.waitUntil(caches.has(VERSION).then(h => h ? null : fill()).catch(() => {})); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\/admin(\.html)?$/.test(u.pathname)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || c.match("./")))));
});
