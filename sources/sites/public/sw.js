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
    // Les fichiers de la balade 3D déjà téléchargés passent dans le nouveau cache (pas de second téléchargement)
    const current = await caches.open(self.GALOP_CACHE);
    for (const key of olderVersions) {
      const old = await caches.open(key);
      for (const path of self.GALOP_LAZY || []) {
        const hit = await old.match(path);
        if (hit && !(await current.match(path))) await current.put(path, hit);
      }
    }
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
  } else if ((self.GALOP_LAZY || []).includes(url.pathname)) {
    // Balade 3D : téléchargée à la première ouverture, puis servie depuis le cache (hors ligne compris)
    event.respondWith((async () => {
      const cache = await caches.open(self.GALOP_CACHE);
      const hit = await cache.match(url.pathname) || await caches.match(url.pathname);
      if (hit) return hit;
      const response = await fetch(event.request);
      if (response.ok) await cache.put(url.pathname, response.clone());
      return response;
    })());
  } else if (url.pathname.startsWith("/assets/")) {
    event.respondWith((async () => await caches.match(url.pathname) || fetch(event.request))());
  }
});
