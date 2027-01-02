const CACHE_NAME = "baby-playground-v1";
const CORE_ASSETS = [
  "/baby/",
  "/baby/manifest.webmanifest",
  "/baby/icon-192.png",
  "/baby/icon-512.png",
  "/baby/icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            void caches
              .open(CACHE_NAME)
              .then((cache) => cache.put("/baby/", copy));
          }
          return res;
        })
        .catch(() => caches.match("/baby/")),
    );
    return;
  }

  if (url.pathname.startsWith("/baby/") || url.pathname.startsWith("/_astro/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              void caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, copy));
            }
            return res;
          }),
      ),
    );
  }
});
