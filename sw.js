// Saves the app on the device so it opens with no internet.
const CACHE = 'po-academy-v1';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('po-academy-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Show the saved copy at once, and quietly fetch a newer one for next time.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; })
      .catch(() => saved || cache.match('./index.html'));
    if (saved) { e.waitUntil(fresh); return saved; }
    return fresh;
  }));
});
