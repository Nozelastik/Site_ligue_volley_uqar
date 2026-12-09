const CACHE_PREFIX = "ligues-uqar-";
const SHELL_CACHE = `${CACHE_PREFIX}shell-v1`;
const DATA_CACHE = `${CACHE_PREFIX}data-v1`;
const IMAGE_CACHE = `${CACHE_PREFIX}images-v1`;

const APP_FILES = [
  "index.html",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-192-maskable.png",
  "icons/icon-512-maskable.png",
  "icons/apple-touch-icon.png"
];

const CSV_FILES = new Set([
  "Volley_ball_teams.csv",
  "Volleyball_schedule.csv"
]);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    const urls = APP_FILES.map(path => new URL(path, self.registration.scope).href);
    await cache.addAll(urls);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) &&
        ![SHELL_CACHE, DATA_CACHE, IMAGE_CACHE].includes(key))
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === "opaque")) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const scopeUrl = new URL(self.registration.scope);
  const isWithinApp = url.origin === scopeUrl.origin &&
    url.pathname.startsWith(scopeUrl.pathname);

  // Main app: network first, with the cached HTML as an offline fallback.
  if (isWithinApp && request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch (error) {
        const cached = await caches.match(new URL("index.html", self.registration.scope).href);
        if (cached) return cached;
        throw error;
      }
    })());
    return;
  }

  // CSV files live in the separate team/schedule repository.
  // Match their exact filenames on raw.githubusercontent.com, regardless of repository path.
  if (url.hostname === "raw.githubusercontent.com" && CSV_FILES.has(url.pathname.split("/").pop())) {
    event.respondWith(networkFirst(request, DATA_CACHE));
    return;
  }

  // Cache team logos hosted in the data repository; network first keeps changed logos current.
  if (url.hostname === "raw.githubusercontent.com" &&
      request.destination === "image" &&
      url.pathname.includes("Site_ligue_volley_uqar_team_schedule/")) {
    event.respondWith(networkFirst(request, IMAGE_CACHE));
    return;
  }

  // Same-origin app shell and icons.
  if (isWithinApp) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      return fetch(request);
    })());
  }
});
