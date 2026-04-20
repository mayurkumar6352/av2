const CACHE = 'av2-v1';
const SHELL = ['/', '/compare', '/favorites', '/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const { request: req } = e;
  const url = new URL(req.url);

  // API calls: network only (never cache)
  if (url.pathname.startsWith('/api/')) return;

  // Navigation: network-first → cache fallback
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(r => {
        caches.open(CACHE).then(c => c.put(req, r.clone()));
        return r;
      }).catch(() => caches.match(req).then(c => c || caches.match('/')))
    );
    return;
  }

  // Images: cache-first (long TTL)
  if (req.destination === 'image') {
    e.respondWith(
      caches.match(req).then(c => c || fetch(req).then(r => {
        if (r.ok) caches.open(CACHE).then(cache => cache.put(req, r.clone()));
        return r;
      }))
    );
    return;
  }

  // Static assets: stale-while-revalidate
  e.respondWith(
    caches.match(req).then(cached => {
      const fresh = fetch(req).then(r => {
        if (r.ok) caches.open(CACHE).then(c => c.put(req, r.clone()));
        return r;
      });
      return cached || fresh;
    })
  );
});
