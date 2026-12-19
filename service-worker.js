const CACHE_NAME = 'chill-drift-v1';
const urlsToCache = [
  '/', // index.html
  '/595751__yellowtree__late-nights-in-osaka.wav',
  '/rain.wav',
  '/icon-192.png'
];

// Install service worker and cache files safely
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.all(
        urlsToCache.map(url => 
          fetch(url)
            .then(response => {
              if (!response.ok) throw new Error('Network response not ok');
              return cache.put(url, response.clone());
            })
            .catch(err => {
              console.warn('Caching failed for', url, err);
              // don't fail the whole install
            })
        )
      );
    })
  );
  self.skipWaiting(); // activate SW immediately
});

// Activate service worker and clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => 
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Intercept fetch requests
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cachedResp => {
      if (cachedResp) return cachedResp;
      return fetch(event.request).catch(() => {
        // Optional: return a fallback if offline
        if (event.request.destination === 'document') {
          return caches.match('/'); // fallback to index.html
        }
      });
    })
  );
});
