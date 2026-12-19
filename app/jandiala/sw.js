// Keeps the Jandiala app working with no internet. Bump VERSION whenever any file in this folder changes.
const VERSION = "jnd14-v3";
const FILES = ["./", "config.js", "questionnaire.js", "routes.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
const fill = () => caches.open(VERSION).then(c => c.addAll(FILES));
self.addEventListener("install", e => { e.waitUntil(fill()); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("jnd14-") && k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("message", e => { if (e.data === "fill") e.waitUntil(caches.has(VERSION).then(h => h ? null : fill()).catch(() => {})); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\/admin(\.html)?$/.test(u.pathname)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || c.match("./")))));
});
