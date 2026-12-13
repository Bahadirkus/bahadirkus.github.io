/* Dipbu service worker
   Kural: önce ağ (her zaman en güncel kampanya), ağ yoksa son kaydedilen kopya.
   Böylece eski veri yalnızca internet olmadığında gösterilir. */
const CACHE = "dipbu-v1";
const SHELL = ["./", "index.html", "manifest.webmanifest", "assets/style.css", "assets/app.js", "data/campaigns.js",
  "assets/logo.svg", "assets/favicon.svg", "assets/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;   // mağaza logoları ve dış bağlantılar tarayıcıya bırakılır
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
