// The build embeds the manifest here so updates never depend on a cached importScripts() response.
self.GALOP_CACHE = "galop-1-cl1fx11j";
self.GALOP_ASSETS = ["/","/assets/index-cl1fx11j.css","/assets/index-cl1fx11j.js","/assets/ride-scene-cl1fx11j.js","/assets/three-r160-cl4.js","/assets/gltf-loader-cl4.js","/assets/bgu-cl4.js","/assets/horse-rig-cl9.js","/assets/poney-cl4.glb","/assets/horse-look-cl5.js","/assets/room-env-cl5.js","/assets/tack3d-cl8.js","/icons/galop-192.png","/icons/galop-512.png","/images/pansage-detail.webp","/images/pansage-epaule.webp","/manifest.webmanifest"];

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
    // Keep one previous cache while an older open tab finishes loading its assets.
    await Promise.all(olderVersions.slice(0, -1).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    // A cache-first HTML shell can stay stale across deployments and reference
    // removed asset hashes. Online navigations must always check the network.
    event.respondWith((async () => {
      try {
        return await fetch(event.request);
      } catch {
        const cache = await caches.open(self.GALOP_CACHE);
        return await cache.match("/") || await caches.match("/") || Response.error();
      }
    })());
  } else if (self.GALOP_ASSETS.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(self.GALOP_CACHE);
      return await cache.match(url.pathname) || fetch(event.request);
    })());
  } else if (url.pathname.startsWith("/assets/")) {
    // A tab still running the previous version may request an older hashed chunk.
    event.respondWith((async () => await caches.match(url.pathname) || fetch(event.request))());
  }
});
