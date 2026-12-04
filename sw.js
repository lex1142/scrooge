// Офлайн-работа: оболочка приложения кэшируется при установке, запросы к API идут в сеть.
const VERSION = "1.0.0";
const CACHE = "scrooge-" + VERSION;
const SHELL = ["./", "index.html", "app.js?v=" + VERSION, "app.css?v=" + VERSION, "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("message", (e) => { if (e.data === "skipWaiting") self.skipWaiting(); });

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // курсы и котировки — только из сети
  e.respondWith(
    caches.match(e.request, { ignoreSearch: url.pathname.endsWith("/") || url.pathname.endsWith("index.html") })
      .then((hit) => hit || fetch(e.request).catch(() => caches.match("index.html"))),
  );
});
