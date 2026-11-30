importScripts("/offline-assets.js");

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(self.GALOP_CACHE);
    await cache.addAll(self.GALOP_ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const olderVersions = (await caches.keys()).filter(key =>
      key.startsWith("galop-1-") && key !== self.GALOP_CACHE);
    // An open page may still request a lazy asset from the previous version.
    await Promise.all(olderVersions.slice(0, -1).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (event.request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(self.GALOP_CACHE);
      try { return await fetch(event.request); } catch { return await cache.match("/"); }
    })());
  } else if (self.GALOP_ASSETS.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(self.GALOP_CACHE);
      return await cache.match(url.pathname) || fetch(event.request);
    })());
  } else if (url.pathname.startsWith("/assets/")) {
    event.respondWith((async () => await caches.match(url.pathname) || fetch(event.request))());
  }
});
