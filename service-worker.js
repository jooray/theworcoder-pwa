// service-worker.js
//
// The build replaces __VERSION__, so every release is a different worker with its own cache.
// Bump the version in package.json for each release.

const VERSION = '__VERSION__';
// Cache storage is shared by every app on this host: only touch caches with our prefix.
const CACHE_PREFIX = 'worcoder-pwa-cache-';
const CACHE_NAME = `${CACHE_PREFIX}${VERSION}`;
const NETWORK_TIMEOUT = 4000;
const urlsToCache = [
  './index.html',
  `./main.min.js?v=${VERSION}`,
  `./styles.css?v=${VERSION}`,
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// The server lets browsers keep scripts for ten years, so bypass the HTTP cache here.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// Open pages are not reloaded from here: the worker cannot see whether there is text in
// them. The page does that itself (src/update.js).
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(
        names
          .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map(name => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

const fromCache = request => caches.open(CACHE_NAME).then(cache => cache.match(request));

// The page itself comes from the network, so opening the app always gives the current
// version. The cached one is for being offline or on a network that does not answer.
async function openPage(request) {
  const network = fetch(request, { cache: 'no-cache' });
  const timeout = new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error('timeout')), NETWORK_TIMEOUT);
  });
  try {
    const response = await Promise.race([network, timeout]);
    if (response.status < 500) return response;
  } catch (error) {
    // fall through to the cache
  }
  return (await fromCache('./index.html')) || network;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') {
    event.respondWith(openPage(request));
  } else if (!request.url.includes('/version.json')) {
    event.respondWith(fromCache(request).then(response => response || fetch(request)));
  }
});
