/* Asladdiin92.github.io — Offline-first Service Worker */
const CACHE_VERSION = "hub-cache-v1";
const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/styles.css",
  "/links.js",
  "/app.js",
  "/qr.js",
  "/favicon.svg",
  "/manifest.json",
  "/stats/",
  "/stats/index.html",
  "/stats/stats.css",
  "/stats/stats.js",
  "/gypsum/",
  "/gypsum/index.html",
  "/gypsum/gypsum.css",
  "/gypsum/gypsum.js",
  "/data/analytics.json",
  "/data/releases.json",
  "/data/profile.json",
  "/data/gypsum-presets.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-First with cache fallback for /data/*.json so fresh telemetry wins when online
  if (url.pathname.startsWith("/data/") && url.pathname.endsWith(".json")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Stale-While-Revalidate for HTML, CSS, JS, SVG, manifest
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
